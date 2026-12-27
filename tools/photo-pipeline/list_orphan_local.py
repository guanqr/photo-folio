# -*- coding: utf-8 -*-
"""只读核对：列出本地 output_photos/ 与 static/analysis/ 中未被 data/photos/ 引用的文件。

用法：python list_orphan_local.py
读取 pipeline_config.json 的 photos_dir / output_dir / analysis_dir；
输出图按 basename 与照片分片 src 比对，分析 JSON 按 stem 与 src stem 比对。
只列出、不删除任何文件（与 list_orphan_photos.py 的 OSS 核对互补）。
"""
import json
import os
import sys

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
sys.path.insert(0, os.path.join(BASE_DIR, "src"))

from compat import setup_windows_stdout
setup_windows_stdout()

from toml_utils import parse_photo_dir


def _load_config():
    config_path = os.path.join(BASE_DIR, "pipeline_config.json")
    config = {}
    if os.path.exists(config_path):
        try:
            with open(config_path, "r", encoding="utf-8") as f:
                config = json.load(f)
        except Exception as e:
            print(f"⚠️  pipeline_config.json 解析失败：{e}")
    defaults = {
        "photos_dir": os.path.abspath(os.path.join(BASE_DIR, "..", "..", "data", "photos")),
        "analysis_dir": os.path.abspath(os.path.join(BASE_DIR, "..", "..", "static", "analysis")),
    }
    for key, default in defaults.items():
        if not config.get(key):
            config[key] = default
    return config


def main():
    config = _load_config()
    photos_dir = config["photos_dir"]
    output_dir = config.get("output_dir", "")
    analysis_dir = config["analysis_dir"]
    if not os.path.isdir(photos_dir):
        print(f"❌ 照片分片目录不存在：{photos_dir}")
        return
    try:
        shards = parse_photo_dir(photos_dir)
    except Exception as e:
        print(f"❌ 照片分片解析失败：{e}")
        return

    entries = [e for _name, items in shards for e in items]
    referenced_imgs = {os.path.basename(e.get("src", "")) for e in entries}
    referenced_imgs.discard("")
    referenced_stems = {os.path.splitext(name)[0] for name in referenced_imgs}

    if output_dir and os.path.isdir(output_dir):
        orphans = [
            f for f in sorted(os.listdir(output_dir))
            if f.lower().endswith((".jpg", ".jpeg")) and f not in referenced_imgs
        ]
        print(f"🖼️  output_photos 未被引用的图片 {len(orphans)} 个（只列出，不删除）：")
        for f in orphans:
            size_kb = os.path.getsize(os.path.join(output_dir, f)) / 1024
            print(f"    - {f}  {size_kb:.1f} KB")
    else:
        print(f"⚠️  output_dir 不存在或未配置：{output_dir}")

    if os.path.isdir(analysis_dir):
        orphans = [
            f for f in sorted(os.listdir(analysis_dir))
            if f.lower().endswith(".json")
            and os.path.splitext(f)[0] not in referenced_stems
        ]
        print(f"📊 static/analysis 未被引用的分析结果 {len(orphans)} 个（只列出，不删除）：")
        for f in orphans:
            size_kb = os.path.getsize(os.path.join(analysis_dir, f)) / 1024
            print(f"    - {f}  {size_kb:.1f} KB")
    else:
        print(f"⚠️  analysis_dir 不存在或未配置：{analysis_dir}")


if __name__ == "__main__":
    main()
