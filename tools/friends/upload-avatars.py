#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""友鏈頭像轉 PNG 並上傳 OSS（images/friends/）。

- 來源目錄：tools/friends/avatars/（本地檔案，已 gitignore）
- 任意 Pillow 可讀取的圖片（png/jpg/jpeg/jfif/webp/gif/bmp 等）轉成 PNG，保留透明度
- 上傳至 OSS `images/friends/<stem>.png`
- 依檔名主幹（stem）匹配 data/friends.toml 條目的 avatar 檔名，上傳成功後把
  avatar 更新為相對路徑 `/images/friends/<stem>.png`（不寫 CDN 前綴，前端按
  imageCDN 拼接）並寫入 PNG 內容哈希 hash（前端加 ?v= 快取失效）
- OSS 憑證複用 tools/photo-pipeline/oss_config.json，缺失時讀 OSS_* 環境變數
- `--dry-run` 只轉檔不連網、不改 TOML
"""
import argparse
import hashlib
import io
import os
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
AVATARS_DIR = ROOT / "tools" / "friends" / "avatars"
FRIENDS_DATA = ROOT / "data" / "friends.toml"
PHOTO_PIPELINE_SRC = ROOT / "tools" / "photo-pipeline" / "src"
OSS_PREFIX = "images/friends/"

BLOCK_RE = re.compile(r"(?ms)^\[\[items\]\].*?(?=^\[\[items\]\]|\Z)")
AVATAR_LINE_RE = re.compile(r'(?m)^(\s*avatar\s*=\s*)"([^"]*)"')


def to_png_bytes(path):
    """任意圖片 → PNG bytes；保留透明底（透明像素不合白底）。"""
    with Image.open(path) as img:
        img = ImageOps.exif_transpose(img)
        has_alpha = "A" in img.getbands() or "transparency" in img.info
        if has_alpha or img.mode in ("P", "PA"):
            out = img.convert("RGBA")
        else:
            out = img.convert("RGB")
        buf = io.BytesIO()
        out.save(buf, format="PNG", optimize=True)
        return buf.getvalue()


def update_data(updates):
    """updates: {stem_lower: (new_avatar_path, png_hash)}；按 [[items]] 區塊替換 avatar/hash，原子寫回。"""
    text = FRIENDS_DATA.read_text(encoding="utf-8")

    def repl_block(m):
        block = m.group(0)
        avatar_match = AVATAR_LINE_RE.search(block)
        if not avatar_match:
            return block
        old_avatar = avatar_match.group(2)
        stem_key = Path(old_avatar).stem.lower()
        if stem_key not in updates:
            return block
        new_avatar, new_hash = updates[stem_key]
        block = AVATAR_LINE_RE.sub(
            lambda mm: f'{mm.group(1)}"{new_avatar}"', block, count=1)
        hash_re = re.compile(r'(?m)^(\s*hash\s*=\s*)"[^"]*"')
        if hash_re.search(block):
            return hash_re.sub(lambda mm: f'{mm.group(1)}"{new_hash}"', block, count=1)
        indented = AVATAR_LINE_RE.search(block)
        indent = re.match(r'^\s*', indented.group(0)).group(0)
        line_end = block.find('\n', indented.end())
        hash_line = f'{indent}hash = "{new_hash}"\n'
        if line_end == -1:
            return block + '\n' + hash_line
        return block[:line_end + 1] + hash_line + block[line_end + 1:]

    new_text = BLOCK_RE.sub(repl_block, text)
    if new_text == text:
        return False
    tmp = FRIENDS_DATA.with_suffix(".toml.tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(new_text)
    os.replace(tmp, FRIENDS_DATA)
    return True


def create_bucket():
    sys.path.insert(0, str(PHOTO_PIPELINE_SRC))
    from oss_utils import create_bucket_from_config
    return create_bucket_from_config()


def main():
    parser = argparse.ArgumentParser(description="友鏈頭像轉 PNG 並上傳 OSS images/friends/")
    parser.add_argument("--input", default=str(AVATARS_DIR),
                        help=f"本地頭像目錄（默認 {AVATARS_DIR}）")
    parser.add_argument("--dry-run", action="store_true", help="只轉檔並列出結果，不上傳、不改 data/friends.toml")
    args = parser.parse_args()

    src_dir = Path(args.input)
    if not src_dir.is_dir():
        print(f"❌ 找不到頭像目錄：{src_dir}")
        sys.exit(1)

    files = sorted(p for p in src_dir.iterdir() if p.is_file() and not p.name.startswith("."))
    if not files:
        print(f"❌ 目錄內沒有圖片：{src_dir}")
        sys.exit(1)

    # 同一 stem 多個檔案會對應同一個 OSS 物件，先檢查
    by_stem = {}
    for p in files:
        key = p.stem.lower()
        if key in by_stem:
            print(f"❌ 檔名主幹重複：{by_stem[key].name} / {p.name}")
            sys.exit(1)
        by_stem[key] = p

    data_stems = set()
    for block in BLOCK_RE.finditer(FRIENDS_DATA.read_text(encoding="utf-8")):
        avatar_match = AVATAR_LINE_RE.search(block.group(0))
        if avatar_match:
            data_stems.add(Path(avatar_match.group(2)).stem.lower())

    bucket = None
    if not args.dry_run:
        try:
            bucket = create_bucket()
        except ValueError as e:
            print(f"❌ OSS 配置错误：{e}")
            sys.exit(1)
        if bucket is None:
            print("❌ 未取得 OSS 憑證，中止上傳")
            sys.exit(1)

    uploads = {}
    failed = 0
    for p in files:
        stem_key = p.stem.lower()
        object_name = f"{OSS_PREFIX}{p.stem}.png"
        try:
            data = to_png_bytes(p)
        except Exception as e:
            print(f"❌ 轉檔失敗：{p.name} — {e}")
            failed += 1
            continue

        if args.dry_run:
            print(f"🖼️  可上傳：{p.name} → {object_name}（{len(data)} bytes）")
            uploads[stem_key] = (f"/{object_name}", hashlib.md5(data).hexdigest()[:8])
            continue

        try:
            bucket.put_object(
                object_name, data,
                headers={
                    "Cache-Control": "public, max-age=86400",
                    "Content-Type": "image/png",
                },
            )
            print(f"☁️  已上傳：{p.name} → {object_name}")
            uploads[stem_key] = (f"/{object_name}", hashlib.md5(data).hexdigest()[:8])
        except Exception as e:
            print(f"❌ 上傳失敗：{p.name} — {e}")
            failed += 1

        if stem_key not in data_stems:
            print(f"⚠️  data/friends.toml 中沒有匹配的 avatar 檔名：{p.name}")

    if not args.dry_run and uploads:
        changed = update_data(uploads)
        print("📝 data/friends.toml 已更新頭像路徑" if changed else "📝 data/friends.toml 無需更新")

    if failed:
        print(f"❌ 完成但有 {failed} 個檔案失敗")
        sys.exit(1)
    print(f"✅ 完成：{len(uploads)} 個頭像")


if __name__ == "__main__":
    main()
