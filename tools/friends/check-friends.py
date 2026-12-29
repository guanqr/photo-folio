#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""友链访问异常检测：读取 data/friends.toml 并逐条探测站点可用性。

异常判定：
- 连接失败 / DNS 解析失败 / TLS 凭证错误 / 超时 / HTTP 4xx/5xx
- HTTP 2xx 但响应体为空或仅空白字符（如站点可访问却返回空白页）
仅作检测并输出报告，默认不修改 data/friends.toml；有异常时退出码为 1。
"""
import argparse
import concurrent.futures
import json
import socket
import ssl
import sys
import tomllib
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FRIENDS_DATA = ROOT / "data" / "friends.toml"
MAX_BODY_BYTES = 8192
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)

sys.path.insert(0, str(ROOT / "tools" / "photo-pipeline" / "src"))
from compat import setup_windows_stdout  # noqa: E402

setup_windows_stdout()


def _error_reason(err):
    """把底层网络异常转为简短中文原因。"""
    if isinstance(err, ssl.SSLCertVerificationError):
        return f"TLS 凭证错误：{err.verify_message or err}"
    if isinstance(err, socket.gaierror):
        return "DNS 解析失败"
    if isinstance(err, (TimeoutError, socket.timeout)):
        return "请求超时"
    if isinstance(err, ConnectionRefusedError):
        return "连接被拒绝"
    if isinstance(err, ConnectionResetError):
        return "连接被重置"
    return str(err) or err.__class__.__name__


def check_friend(item, timeout=10):
    """探测单个友链，返回 {name, url, ok, status, final_url, reason}。"""
    name = item.get("name", "")
    url = item.get("url", "")
    result = {
        "name": name,
        "url": url,
        "ok": False,
        "status": None,
        "final_url": "",
        "reason": "",
    }
    if not url:
        result["reason"] = "缺少 url"
        return result

    req = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            status = getattr(resp, "status", None)
            final_url = resp.geturl()
            result["status"] = status
            result["final_url"] = final_url
            if status is not None and status >= 400:
                result["reason"] = f"HTTP {status}"
                return result
            if status is not None and 200 <= status < 300:
                body = resp.read(MAX_BODY_BYTES)
                if not body.strip():
                    result["reason"] = "内容空白（空响应）"
                    return result
            result["ok"] = True
            return result
    except urllib.error.HTTPError as e:
        result["status"] = e.code
        result["final_url"] = e.geturl() if hasattr(e, "geturl") else url
        result["reason"] = f"HTTP {e.code} {e.reason}".strip()
        try:
            e.close()
        except Exception:
            pass
        return result
    except urllib.error.URLError as e:
        result["reason"] = _error_reason(e.reason)
        return result
    except Exception as e:  # noqa: BLE001 - 单条异常不影响其他链接检测
        result["reason"] = _error_reason(e)
        return result


def load_items():
    if not FRIENDS_DATA.exists():
        raise FileNotFoundError(f"找不到友链数据文件：{FRIENDS_DATA}")
    with FRIENDS_DATA.open("rb") as f:
        data = tomllib.load(f)
    items = data.get("items", [])
    if not isinstance(items, list):
        raise ValueError("data/friends.toml 缺少 [[items]] 列表")
    return items


def main():
    parser = argparse.ArgumentParser(description="检测 data/friends.toml 中的友链是否访问异常")
    parser.add_argument("--timeout", type=float, default=10, help="单条请求超时秒数（默认 10）")
    parser.add_argument("--workers", type=int, default=4, help="并发探测数（默认 4）")
    parser.add_argument("--json", action="store_true", help="以 JSON 输出结果")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout 必须大于 0")
    if args.workers < 1:
        parser.error("--workers 必须大于等于 1")

    try:
        items = load_items()
    except Exception as e:  # noqa: BLE001
        print(f"❌ 读取友链数据失败：{e}", file=sys.stderr)
        return 2

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        results = list(pool.map(lambda item: check_friend(item, args.timeout), items))

    if args.json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
    else:
        for row in results:
            mark = "✓" if row["ok"] else "✗"
            detail = row["reason"] if not row["ok"] else ""
            if row["ok"] and row["final_url"] and row["final_url"] != row["url"]:
                detail = f"→ {row['final_url']}"
            suffix = f"  {detail}" if detail else ""
            print(f"{mark} {row['name']}  {row['url']}{suffix}")
        failed = sum(1 for row in results if not row["ok"])
        print(f"\n共 {len(results)} 个友链：正常 {len(results) - failed}，异常 {failed}")

    return 0 if all(row["ok"] for row in results) else 1


if __name__ == "__main__":
    sys.exit(main())
