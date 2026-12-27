# -*- coding: utf-8 -*-
"""输入目录扫描：递归收集原图，输出仍按 basename 平铺。

原图目录可由用户按任意层级子资料夹分类，程序不关心分类含义；只读取
全部 .jpg / .jpeg（大小写不敏感）。输出图、站点 src 与图像分析结果
都只使用 basename，因此不同子资料夹出现同名原图会导致互相覆盖——
扫描阶段直接报错列出冲突路径，不静默覆盖。
"""
import os

IMAGE_EXTS = (".jpg", ".jpeg")


def collect_input_images(input_dir):
    """递归返回 [(basename, full_path)]，按相对路径排序；重名时抛 ValueError。"""
    found = []
    for root, dirs, files in os.walk(input_dir):
        dirs.sort()
        for name in sorted(files):
            if not name.lower().endswith(IMAGE_EXTS):
                continue
            full_path = os.path.join(root, name)
            rel_path = os.path.relpath(full_path, input_dir)
            found.append((name, full_path, rel_path))
    found.sort(key=lambda item: item[2].replace(os.sep, "/").casefold())

    seen = {}  # casefold(basename) -> relative path
    conflicts = []
    for name, _full, rel in found:
        key = name.casefold()
        if key in seen:
            conflicts.append((seen[key], rel))
        else:
            seen[key] = rel
    if conflicts:
        lines = ["输入目录存在同名图片（平铺输出与站点 src 只使用文件名，重名会互相覆盖）："]
        lines.extend(f"  - {first} 与 {second}" for first, second in conflicts)
        raise ValueError("\n".join(lines))

    return [(name, full_path) for name, full_path, _rel in found]


def map_input_images(input_dir):
    """返回 {basename: full_path}，供 backfill 脚本按 src basename 查找原图。"""
    return {name: full_path for name, full_path in collect_input_images(input_dir)}
