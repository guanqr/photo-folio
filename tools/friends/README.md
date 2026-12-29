# 友鏈工具

把本地友鏈頭像統一轉成保留透明底的 PNG，上傳到 OSS `images/friends/`，並同步更新 `data/friends.toml` 的 `avatar` 相對路徑。

## 目錄結構

```
tools/friends/
├── upload-avatars.py      # 轉 PNG + 上傳 + 回寫 TOML
├── check-friends.py       # 檢測友鏈訪問異常（不改資料）
├── avatars/               # 本地來源頭像，gitignore，不入庫
└── README.md
```

## 友鏈異常檢測

```bash
python tools/friends/check-friends.py                  # 預設逾時 10s、併發 4
python tools/friends/check-friends.py --timeout 8 --workers 4
python tools/friends/check-friends.py --json           # 機器可讀輸出
```

- 讀取 `data/friends.toml`，依 TOML 順序檢測全部友鏈；不修改任何檔案
- 異常判定：連線失敗、DNS 解析失敗、TLS 憑證錯誤、逾時、HTTP 4xx/5xx，以及 HTTP 2xx 但回應內容為空或僅空白（可訪問卻內容空白）
- 有異常時退出碼為 1，全部正常為 0；`--json` 輸出每條結果含 `name`/`url`/`ok`/`status`/`final_url`/`reason`

## 頭像上傳

## 前置

- 依賴：`Pillow`、`oss2`（沿用 `tools/photo-pipeline/requirements.txt`）
- OSS 憑證：複用 `tools/photo-pipeline/oss_config.json`；該檔不存在時讀取環境變數 `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET` / `OSS_ENDPOINT` / `OSS_BUCKET_NAME`

## 用法

把頭像放進 `tools/friends/avatars/`，檔名主幹需與 `data/friends.toml` 中對應項目的 `avatar` 檔名主幹一致（例如 `reuixiy.png` 對應 `/images/friends/reuixiy.png`，任意擴展名均可）：

```bash
python tools/friends/upload-avatars.py --dry-run   # 只轉檔並列出結果，不上傳、不改 TOML
python tools/friends/upload-avatars.py             # 轉 PNG、上傳 OSS、回寫 data/friends.toml
```

- 任意 Pillow 可讀取的圖片格式會轉為 PNG，保留透明通道（透明底不合白底）
- 上傳路徑為 OSS `images/friends/<檔名主幹>.png`
- `data/friends.toml` 保存相對路徑 `/images/friends/<stem>.png` 與 PNG 內容哈希 `hash`，前端模板按 `site.Params.imageCDN` 拼接 CDN URL 並以 `?v=<hash>` 令同名換圖即時失效
