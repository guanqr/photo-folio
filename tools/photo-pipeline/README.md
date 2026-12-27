# 摄影作品批量处理工具

自动为摄影作品添加水印、缩放尺寸、压缩输出，从 EXIF 中提取拍摄参数并**直接写入站点数据源 `data/photos/` 分片**（按拍摄年份拆分，本仓库根目录，单一数据源）。

## 目录结构

```
tools/photo-pipeline/
├── run.py                   # 入口（python run.py）
├── backfill_camera_lens.py  # 一次性回填相机/镜头（历史数据迁移）
├── backfill_source_hash.py  # 一次性回填输入图 source_hash（接入换图检测前）
├── backfill_gps.py          # 一次性回填原图 EXIF GPS 坐标 lat/lng
├── backfill_time.py         # 一次性回填拍摄时刻（time 变化后重新归档分片）
├── backfill_published.py    # 一次性按 git 历史回填发布时间 published
├── list_orphan_photos.py    # OSS 孤儿对象核对（只读）
├── list_orphan_local.py     # 本地 output_photos / static/analysis 孤儿文件核对（只读）
├── src/                     # 源代码
│   ├── main.py              # 调度逻辑 + 路径配置读取
│   ├── input_utils.py       # 原图目录递归扫描（允许任意子文件夹；basename 重名报错）
│   ├── compat.py            # Windows stdout UTF-8 / 原子写 / JS 取整
│   ├── exif_utils.py        # EXIF 提取
│   ├── hash_utils.py        # 文件内容 MD5
│   ├── toml_utils.py        # TOML 读写 + 分片目录（data/photos/）解析/归档（保留 address/lat/lng/hash 等扩展字段）
│   ├── watermark.py         # 水印与处理
│   ├── analysis.py          # 图像分析预计算（直方图/色卡/影调，输出 static/analysis/）
│   └── oss_utils.py         # OSS 上传
├── scripts/
│   └── download_font.py     # 字体下载（fonts/ 目录，gitignore）
├── pipeline_config.example.json  # 输入/输出目录、照片分片目录与拆分年份模板
├── oss_config.example.json # OSS 凭证模板（oss_config.json 不入库）
└── requirements.txt        # Pillow、oss2
```

**照片原图/输出图不在仓库内**（体积大），路径由 `pipeline_config.json` 指定（复制 example 修改；input_dir/output_dir 未配置时直接退出并提示，不会回退默认路径）。`data/photos/` 分片由管线直写（按拍摄年份归档，早于 `photos_split_from_year` 的并入 `pre-<年份>.toml`）。

## 准备工作

1. 安装依赖并下载字体：

```bash
pip install -r requirements.txt
python scripts/download_font.py
```

2. 复制 `pipeline_config.example.json` 为 `pipeline_config.json`，填写照片输入/输出目录（必填，照片目录在仓库外；photos_dir 可省略，缺省 data/photos；photos_split_from_year 可省略，缺省 2024；analysis_dir 可省略，缺省 static/analysis/）
3. （可选）复制 `oss_config.example.json` 为 `oss_config.json` 并填写 OSS 凭证（文件已 gitignore，不会入库）
4. 将需要处理的 `.jpg` / `.jpeg` 照片放入配置的输入目录（`input_dir` 内可按题材/月份等任意層級分子資料夾整理；管線遞迴讀取全部圖片，輸出圖仍平鋪到 `output_dir` 根目錄、站點 `src` 只取檔名，不保留子資料夾結構）。不同子資料夾出現同名原圖時，因平鋪輸出會互相覆蓋，管線與回填腳本會在處理前報錯並列出衝突路徑

## 使用方法

```bash
cd tools/photo-pipeline
python run.py            # 增量处理（只处理新增/源图变化的照片）
python run.py --force    # 全量重跑（忽略 source_hash 增量检测）
```

原图自带 EXIF GPS 时坐标已直接写入照片分片（无 GPS 留空）；仍缺坐标的照片再填 `address` 后运行 `python tools/geocode/geocode-photos.py`（站点根目录，详见站点 README）。

### 照片改名

只需要把 `input_dir` 里的原图改名，然后重新运行 `python run.py`，不需要手动改 TOML、删除 output 旧图或手动清理 OSS：

- 管线按 `source_hash`（原图内容 MD5）匹配「旧 src 已无对应原图」的条目与「未被引用且内容相同」的新原图；只有唯一匹配时才自动识别改名。
- 自动更新 `data/photos/` 对应条目的 `src`（保留手填字段、`published`、顺序与系列归属），并把 `output_photos/<旧名>`、`static/analysis/<旧名>.json` 迁移为新名；内容未变不重算水印/分析。
- 上传新文件名到 OSS 成功后，自动删除不再被任何条目引用的旧 OSS 对象（`images/photos/<旧名>`）；删除失败只警告，可用 `list_orphan_photos.py` 核对。
- 若同一内容存在多个旧条目或多个新原图，无法唯一匹配时打印警告并跳过自动改名，不会误改。
- 旧条目缺少 `source_hash` 时无法自动匹配，需先运行 `backfill_source_hash.py`。

## 处理内容

- **缩放**：长边缩放至 1920px
- **焦距**：优先读取 EXIF `FocalLengthIn35mmFilm`（35mm 等效焦距）；缺失或为 0 时回退 `FocalLength`，避免手机物理焦距（如 4mm）写入站点
- **水印**：`Guanqr Photography @ 年份` 底部居中（年份从 EXIF 读取，颜色按水印文字实际区域明暗自动选黑白）
- **压缩**：JPEG 质量循环递减，控制在 400KB 以内
- **图像分析**：对全分辨率原图（加水印前）预计算统计——RGB（宽色域统计，避免 8-bit sRGB 通道端点削波堆积）/明度/饱和度/色相直方图、6 主色色卡、影调定性（九调/动态范围/剪裁警告/区域系统），结果写 `static/analysis/{文件名}.json`（含 v 算法版本号，当前 v7），灯箱直接加载渲染、不再在线采样（每张约 8KB、压缩后约 3.6KB；全分辨率逐像素只付一次，见下「增量处理」）

## 照片分片自动更新

新增照片按拍摄年份写入对应分片，并按拍摄时间（新→旧）插到既有条目之间；EXIF 拍摄参数自动填入，手动字段留空；已有条目的手动编辑内容（alt/category/place/location/description/series/species/featured/address 等）与手动调整的前后顺序完整保留。同名换图（source_hash 变化）成功重出后，focus/iso/aperture/shutter/time/camera/lens 会随新 EXIF 更新；lat/lng 仅在新图自带 GPS 时覆盖（无 GPS 不抹掉地址地理编码结果）；新照片处理失败不会写入条目。

| 字段 | 来源 |
|------|------|
| focus / iso / aperture / shutter / time | EXIF 自动提取（focus 为 35mm 等效焦距，缺失回退物理焦距） |
| camera / lens | EXIF 自动提取 |
| published | 条目首次写入时的时间戳（RSS 按发布时间排序；重跑/同名换图不变，旧条目缺省时站点回退拍摄时间） |
| width / height | 处理后图片尺寸（从输出目录读取） |
| hash | 处理后图片内容 MD5 前 8 位（图片 URL 的 `?v=` 缓存版本号） |
| alt / category / place / location / description / address | 留空，手动填写 |
| lat / lng | 原图自带 EXIF GPS 时自动提取（度分秒转十进制度，无坐标留空）；否则由站点侧 geocode-photos.py 从 address 生成 |
| series / species / is_cover / featured | 不自动生成，手动添加后保留（species 对应 data/birds.toml 的鸟种 id） |

## 历史数据回填（一次性）

旧版本未记录相机/镜头信息时，可运行：

```bash
python backfill_camera_lens.py <original_photos目录> <photos目录>
```

脚本只读取 EXIF 并更新分片的 `camera`/`lens` 字段，不处理图片、不上传 OSS。

### 回填 GPS 坐标

旧数据没有坐标、而原图自带 GPS 时：

```bash
python backfill_gps.py <original_photos目录> <photos目录>
```

自带 GPS 的坐标覆盖旧值（EXIF 实测优先于 address 地理编码）；读不到坐标的条目保持原值，不抹掉地理编码结果。只读 EXIF、只改分片。

### 回填拍摄时刻

```bash
python backfill_time.py <original_photos目录> <photos目录>
```

只读 EXIF 回填 `time`；读不到时刻的条目保持原值。time 变化后按拍摄年份重新归档分片并重新定位，既有手动顺序保留。

### 回填发布时间

旧数据没有 `published` 时（RSS 会回退拍摄时间），可按 git 提交历史一次性回填：

```bash
python backfill_published.py <photos目录>
```

以每张作品的 `src` 首次出现在照片数据（兼容迁移前的 `data/photo.toml`）的提交时间为发布时间；已有 `published` 不覆盖，无法溯源的条目保留空值。只读 git 历史、只改分片，不做图片处理/上传/分析。

## 孤儿对象核对（只读）

照片改名或从分片移除后，旧 OSS 对象与本地 output/analysis 文件可能不再被站点引用，但管线不会全部自动清理。运行：

```bash
python list_orphan_photos.py                 # 读取 pipeline_config.json 的 photos_dir，核对 OSS
python list_orphan_photos.py <photos目录>
python list_orphan_local.py                  # 读取配置的 photos_dir / output_dir / analysis_dir，核对本地文件
```

`list_orphan_photos.py` 分页拉取 OSS `images/photos/` 对象，与照片数据所有 `src` 的 basename 比对，列出远端存在但不再被引用的对象（含大小与最后修改时间）。`list_orphan_local.py` 比对 `output_photos/` 图片 basename 与 `static/analysis/*.json` stem，列出未被任何条目引用的本地文件。两个脚本都**只读，不删除任何对象/文件**；删除请手动执行。注意：本地删除图片但仍保留分片条目时，对象仍算被引用，不会出现在清单里。

## 增量处理

只处理新增或源图内容变化的照片（照片分片的 `source_hash` 与输入文件 MD5 比较），未变化的自动跳过；同名换图（source_hash 变化）成功重出后会同步更新 focus/iso/aperture/shutter/time/camera/lens 等 EXIF 字段（lat/lng 仅新图自带 GPS 时更新），手动字段保留。`python run.py --force` 忽略该检测、重新处理全部照片。OSS 同步：本次实际处理/改名的照片始终覆盖上传；未处理但在云端缺失的**当前 TOML 引用文件**也会补传（避免本地有、云端无的 404）；output 目录中未被任何条目引用的残留旧图不会上传；其余跳过；待传文件默认 4 线程并发（`sync_new_photos(..., max_workers=N)` 可调，1 = 串行）。**图像分析为独立惰性步骤**：结果缺失或算法版本（JSON 的 v 字段）过期才重算；`--force` 仅重出图时不重算分析（源图未变），首次接入自动全量回填（一次性逐像素成本），此后日常运行只分析新增照片。每次运行都会按输出图字节重算 `hash`（未变化时值相同），上传对象写入一年 `immutable` 长缓存——图片 URL 带内容哈希，可放心缓存，同名换图会生成新 URL。

输出图与各照片分片均采用临时文件 + `os.replace` 原子写（TOML 固定 LF）；OSS 上传成功后才写分片，上传失败时站点数据保持旧版本。新增照片会打印「请填写 alt/category/place/location」提醒，并在总结中计数。
