#!/usr/bin/env python3
"""CSS 自定义属性自检：SCSS 中所有 var(--x) 必须有定义或明确来自 JS/模板。

只做静态检查，不启动浏览器；动态变量在 JS/模板里 setProperty 的，列入
DYNAMIC_ALLOWLIST。CI 在构建前运行。
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
SCSS_ROOT = ROOT / "themes/photofolio/assets/scss"
JS_ROOT = ROOT / "themes/photofolio/assets/js"
LAYOUT_ROOT = ROOT / "themes/photofolio/layouts"

DEF_RE = re.compile(r"(--[a-z0-9-]+)\s*:")
DEF_MIXIN_RE = re.compile(r"defineColorHSL\(\s*(--[a-z0-9-]+)")
DEF_SET_RE = re.compile(r"setProperty\(\s*['\"](--[a-z0-9-]+)")
DEF_INLINE_RE = re.compile(r"(--[a-z0-9-]+)\s*:")
REF_RE = re.compile(r"var\(\s*(--[a-z0-9-]+)")
COMMENT_RE = re.compile(r"/\*.*?\*/|//[^\n]*", re.S)

# 由 JS / 模板内联样式写入，或作为可选覆盖值使用
DYNAMIC_ALLOWLIST = {
    "--base-font-size",
    "--font-body",
    "--font-footer",
    "--font-heading",
    "--font-meta",
    "--card-glow-x",
    "--card-glow-y",
    "--card-glow-r",
    "--carousel-progress-duration",
    "--d",
    "--filter-fade-l",
    "--filter-fade-r",
    "--header-progress",
    "--lb-analysis-h",
    "--lightbox-autoplay-duration",
    "--nav-dropdown-h",
    "--photo-blur",
    "--strip-ratio",
    "--w",
}

# Sass 插值生成的动态前缀（如鸟种保育等级）
DYNAMIC_PREFIXES = ("--color-bird-status-",)


def main():
    defined = set()
    refs = []

    def scan(path, patterns):
        text = COMMENT_RE.sub("", path.read_text(encoding="utf-8"))
        for line_no, line in enumerate(text.splitlines(), 1):
            for pattern in patterns:
                defined.update(pattern.findall(line))
            for name in DEF_MIXIN_RE.findall(line):
                defined.update((name, f"{name}-h", f"{name}-s", f"{name}-l"))
            for name in REF_RE.findall(line):
                refs.append((name, path, line_no))

    for path in sorted(SCSS_ROOT.rglob("*.scss")):
        scan(path, (DEF_RE,))
    for root in (JS_ROOT, LAYOUT_ROOT):
        for path in sorted(root.rglob("*")):
            if path.is_file() and path.suffix in (".js", ".html"):
                scan(path, (DEF_SET_RE, DEF_INLINE_RE))

    missing = {}
    for name, path, line_no in refs:
        dynamic_prefix = any(name.startswith(prefix) for prefix in DYNAMIC_PREFIXES)
        if name not in defined and name not in DYNAMIC_ALLOWLIST and not dynamic_prefix:
            missing.setdefault(name, []).append(f"{path.relative_to(ROOT)}:{line_no}")

    if missing:
        for name, locations in sorted(missing.items()):
            print(f"未定义 CSS 变量 {name}: {', '.join(locations[:5])}", file=sys.stderr)
        sys.exit(1)

    print(f"CSS 变量检查通过：{len(defined)} 个定义、{len(refs)} 处引用")


if __name__ == "__main__":
    main()
