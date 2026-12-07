#!/usr/bin/env python3
"""断点一致性检查：JS 常量、SCSS 媒体查询与布局档位信号必须严格互补。

校验项：
- breakpoints.js 的 BP_DESKTOP_MIN / BP_LIGHTBOX_NARROW 与对应 CSS 查询配对；
- --layout-tier / --layout-tier-exit 的入口与出口阈值（出口 +20px 滞回）；
- SCSS 中不出现清单外的数值媒体查询宽度。

只在源码层做静态检查，不启动浏览器；CI 在构建前运行。
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
JS_PATH = ROOT / "themes/photofolio/assets/js/breakpoints.js"
SCSS_ROOT = ROOT / "themes/photofolio/assets/scss"

JS_RE = re.compile(r"export const (BP_[A-Z_]+)\s*=\s*(\d+)\s*;")
WIDTH_RE = re.compile(r"\((min|max)-width:\s*(\d+)px\)")
TIER_RE = re.compile(
    r"@media \(min-width:\s*(\d+)px\)\s*\{\s*:root\s*\{\s*"
    r"(--layout-tier(?:-exit)?)\s*:\s*([a-z]+)\s*;\s*\}\s*\}",
)


def fail(errors):
    for error in errors:
        print(f"断点检查失败：{error}", file=sys.stderr)
    sys.exit(1)


def main():
    if not JS_PATH.exists():
        fail([f"找不到 {JS_PATH.relative_to(ROOT)}"])

    js_consts = {name: int(value) for name, value in JS_RE.findall(JS_PATH.read_text(encoding="utf-8"))}
    for name in ("BP_DESKTOP_MIN", "BP_LIGHTBOX_NARROW"):
        if name not in js_consts:
            fail([f"{JS_PATH.relative_to(ROOT)} 缺少 {name}"])

    widths = set()
    queries = set()
    tiers = {}
    errors = []
    for path in sorted(SCSS_ROOT.rglob("*.scss")):
        text = path.read_text(encoding="utf-8")
        for line_no, line in enumerate(text.splitlines(), 1):
            for kind, value in WIDTH_RE.findall(line):
                widths.add(int(value))
                queries.add((kind, int(value)))
            match = TIER_RE.search(line)
            if match:
                value, prop, tier = match.groups()
                value = int(value)
                key = (prop, tier)
                if key in tiers:
                    errors.append(f"{path.relative_to(ROOT)}:{line_no} 重复定义 {prop}: {tier}")
                tiers[key] = value

    desktop = js_consts["BP_DESKTOP_MIN"]
    lightbox = js_consts["BP_LIGHTBOX_NARROW"]

    def require_width(kind, value, label):
        if (kind, value) not in queries:
            errors.append(f"{label} 缺少 {kind}-width: {value}px")

    # 桌面断点：max-width = JS 值 − 1，min-width = JS 值
    require_width("max", desktop - 1, f"BP_DESKTOP_MIN={desktop}")
    require_width("min", desktop, f"BP_DESKTOP_MIN={desktop}")
    # 灯箱窄屏：JS 为闭区间上限，max-width = JS 值，min-width = JS 值 + 1
    require_width("max", lightbox, f"BP_LIGHTBOX_NARROW={lightbox}")
    require_width("min", lightbox + 1, f"BP_LIGHTBOX_NARROW={lightbox}")

    # 档位入口：500 / 768 / 1000 为断点边界，CSS 用 +1 的 min-width 切档；
    # 桌面与灯箱常量必须分别落在 md / lg 入口
    expected_tiers = {
        ("--layout-tier", "sm"): 501,
        ("--layout-tier", "md"): desktop,
        ("--layout-tier", "lg"): lightbox + 1,
        ("--layout-tier-exit", "sm"): 521,
        ("--layout-tier-exit", "md"): 789,
        ("--layout-tier-exit", "lg"): 1021,
    }
    for key, value in expected_tiers.items():
        actual = tiers.get(key)
        if actual != value:
            errors.append(f"{key[0]}: {key[1]} 期望 {value}px，实际 {actual if actual is not None else '缺失'}")

    # 出口阈值 = 入口 + 20px 滞回
    for tier in ("sm", "md", "lg"):
        entry = tiers.get(("--layout-tier", tier))
        exit_value = tiers.get(("--layout-tier-exit", tier))
        if entry is not None and exit_value is not None and exit_value - entry != 20:
            errors.append(f"{tier} 档出口 {exit_value}px 与入口 {entry}px 的滞回不是 20px")

    # 数值断点白名单：500/501、521、768/769、789、1000/1001、1021
    allowed = {500, 501, 521, 768, 769, 789, 1000, 1001, 1021}
    unexpected = sorted(widths - allowed)
    if unexpected:
        errors.append(f"出现清单外的媒体查询宽度：{unexpected}")

    if errors:
        fail(errors)

    print(
        "断点检查通过："
        f"BP_DESKTOP_MIN={desktop}（max {desktop - 1} / min {desktop}），"
        f"BP_LIGHTBOX_NARROW={lightbox}（max {lightbox} / min {lightbox + 1}）；"
        "档位入口 501/769/1001，出口 521/789/1021（+20px）"
    )


if __name__ == "__main__":
    main()
