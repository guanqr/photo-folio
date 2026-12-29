# 架构与数据模型

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 技术栈

- **Hugo** ≥ 0.139.0（标准版；SCSS 由外部 Dart Sass 1.107.0 独立版编译，JS 由内置 esbuild 打包）
- **自定义主题** `themes/photofolio`
- **数据格式** TOML（`data/photos/*.toml` 照片分片、`data/locations.toml`、`data/birds.toml`、`data/friends.toml`、`data/camera_models.toml`）
- **部署** GitHub Pages + 阿里云 OSS CDN
- **JS** ES6 模块，Hugo `js.Build`（esbuild）打包
- **CSS** SCSS，Hugo `css.Sass` 经外部 Dart Sass 1.107.0 编译（`transpiler: dartsass`；模块用 `@use`，base 共享模块 `as *`；`unquote` 改 `string.unquote`，无弃用警告）

---

## 照片数据结构

每张照片在 `data/photos/` 的某个分片中为一条 `[[photo]]` 记录（分片按拍摄年份拆分，2024 年以前合并为 `pre-2024.toml`）：

```toml
[[photo]]
src = "/images/photos/示例.jpg"   # 图片路径（相对于 static/ 或 CDN）
alt = "照片标题"
category = "scenery"               # scenery(風光：城市/乡村/山河合并)/humanist/floral/animal/stilllife(靜物)
focus = "24"                       # 35mm 等效焦距（优先 FocalLengthIn35mmFilm；缺失回退 FocalLength）
iso = "100"
aperture = "5.6"
shutter = "1/250"
camera = "Panasonic DMC-FT5"       # 相机（EXIF Model；缺品牌时补 Make；管线自动填）
lens = "LEICA DG 12-60"           # 镜头（EXIF LensModel；管线自动填）
time = "2025-10-05 15:33:52"      # 拍摄时刻（EXIF 原始口径；Hugo 只认带秒的 HH:MM:SS 与纯日期，无秒的 HH:MM 会解析报错）
place = "云南丽江"                  # 拍摄地点
location = "云南"                   # 所属地区（足迹地点注册与地图聚合依据）
address = "云南省丽江市玉龙雪山"     # 详细地址（选填，geocode-photos.py 地理编码输入；原图无 GPS 时补坐标）
lat = "27.1059"                    # 纬度（选填；原图自带 EXIF GPS 时管线自动填，否则由 address 地理编码生成；足迹地图点迹用）
lng = "100.1812"                   # 经度（同上）
hash = "a1b2c3d4"                  # 输出图内容哈希（管线自动生成；图片 URL 以 ?v= 拼接，换图即刷新缓存）
source_hash = "…"                 # 输入图内容 MD5 全 32 位（管线自动生成；换图检测用，站点不消费）
published = "2026-11-12T10:00:00+08:00"  # 发布时间（管线新建条目时写入一次，重跑/换图不变；RSS 排序用，旧条目缺失回退 time）
series = "割蔺草"                   # 组照名称（同组照片填相同值，单张留空）
species = "fairy-pitta"            # 鸟种 id（选填；对应 data/birds.toml，灯箱显示觀鳥圖鑑）
is_cover = false                   # 是否为组照封面（同组仅一张为 true）
featured = true                    # 精选标记（可选；true 的横构图照片进入首页轮播，OG 封面回退与歸檔页「精選」筛选包含全部精选照片）
```

- `category` 必须是 `content/categories/<key>/` 下存在的分类：构建期在 `photo-sorted` 唯一入口校验，拼错即 `errorf`（否则该分类照片只会出现在歸檔页、从分类页静默消失）

### 机身商用名映射（`data/camera_models.toml`）

```toml
[[camera]]
exif = "HUAWEI EBG-AN00"  # 必须与照片数据的 camera 字段逐字一致
name = "HONOR 30 Pro"     # 展示用商用名
```

- 未收录的机型代码原样展示（如 `NIKON Z 8` 的 EXIF 值本身即商用名，无需登记）
- 唯一查表实现 `utils/camera-name.html`（调用方用 `partialCached`、variant 取机型代码）；拍攝檔案頁机身排行与照片卡 `data-camera`（灯箱「機身」行）共用，未收录时回退原值

### 足迹地图与地点页（`data/locations.toml`）

```toml
[[location]]
name = "雲南"     # 必须与照片数据（data/photos/）的 location 字段逐字一致
slug = "yunnan"  # 地点页 URL：/footprint/yunnan/（必填、唯一；缺省不自动生成，适配器会 errorf）
lat = 26.86      # 保留备用
lng = 100.23
```

- 本表预登记全部 34 个省级地区（含港澳台）；内容适配器只为照片实际使用的地点生成 `/footprint/<slug>/` 页面，预留但无照片的地区不产生空页；照片 `location` 未登记进本表时构建报错（避免地图/地点链接指向未生成页面）
- `lat/lng` 保留备用：当前地图点迹使用照片 `photo.lat/lng`，地点页不依赖坐标；注册表不再输出坐标
- 地图陆地与省界几何为一次性生成数据（`themes/photofolio/static/maps/land-10m.json` 世界陆地 10m、`provinces.json` 中国省级边界线含港澳台——省界源要素需剔除无 adcode 的十段线/插图要素；管线 `python tools/map-data/generate-maps.py`，下载缓存 tools/map-data/vendor 不入库、临时文件原子替换写入、缓存损坏自动重下载）；几何统一为 `{quant, delta, data}`——整数对量化后再做增量编码（首点绝对、其余相邻差值，渲染端逐点累加还原），坐标点集与绝对坐标格式逐位一致，体积约减半（2026-11-15）
- 省/国名映射唯一源 `tools/map-data/map_names.py`（PROVINCE_NAMES/COUNTRY_NAMES）；`generate-maps.py` 直接 import，其中生成到 `themes/photofolio/assets/js/map-names.js` 的渲染端映射只包含 PROVINCE_NAMES（勿手改；`--names-only` 只刷新映射），COUNTRY_NAMES 仅生成器过滤海外国家边界时内部使用；PROVINCE_NAMES 已全量覆盖 34 个省级地区（新增国内拍摄地无需再改），新增海外国家仍需登记 COUNTRY_NAMES

### 排序规则
- **分片内顺序即展示顺序**：`data/photos/` 按拍摄年份拆分，每个文件内部按「新→旧」保存；分片拼接顺序为 4 位年份降序、`pre-YYYY` 排最后（2026-11-20）
- **同一天的手动调序直接生效**：把条目在分片内上下移动即可，不再按 `time` 重排；管线 `write_photo_dir` 保持既有顺序，新条目/换图后 time 变化的条目按拍摄时间（新→旧）插入对应年份分片
- 跨日顺序始终由拍摄时间保证；手动调整只影响同一天的先后（跨日拖动会照文件顺序展示，不建议）
- 排序管线唯一实现：`layouts/partials/photo-sorted.html`（拼接分片、文件内顺序原样返回，不接受 `order` 参数；调用方用 `partialCached` 显式 variant `"display"`）

### 观鸟图鉴（`data/birds.toml`）

```toml
# 观鸟系列名：属于该系列的照片即使缺 species 也显示图鉴开关
bird_series = "觀鳥"

[[bird]]
id = "fairy-pitta"             # 与照片数据的 species 字段对应（唯一）
name = "仙八色鶇"               # 种名：图鉴标题缺省值
display_name = "俗名（種名）"    # 可选：仅覆盖图鉴标题（俗名与种名不同时使用）
latin = "Pitta nympha"           # 种拉丁学名：显示在标题下方
order = "雀形目"
order_latin = "Passeriformes"
family = "八色鶇科"
family_latin = "Pittidae"
genus = "八色鶇屬"
genus_latin = "Pitta"
distribution = "分布区域说明"
habitat = "栖息环境说明"
habits = "习性说明"
conservation_level = "vu"        # lc / nt / vu / en / cr / domestic；文案与底色由该值决定

[[bird.source]]
label = "资料来源名称"
url = "https://example.com/source"
```

- 照片填 `species = "<id>"` 后，灯箱详情栏底部显示可折叠「觀鳥圖鑑」（默认收起、开合状态跨切图保持、关闭灯箱复位）；标题优先用可选 `display_name`、缺省回落 `name`，种拉丁学名（`latin`）直接显示在标题下方（斜体小字），分类列表只保留目→科→屬（中文 + 拉丁学名），另展示分布區域、棲息地、習性、資料來源；物种名标题右侧显示保育等级标签（只维护 `conservation_level`，标签文案走 i18n、底色按等级切换），无插图、观察记录
- 属于 `bird_series` 的照片即使缺 `species` 也显示图鉴开关；展开显示「缺少鳥種圖鑑資料」空状态卡（沿用分析失败卡样式），补上 `species` 后显示图鉴
- `utils/bird-registry.html` 构建期校验：id 唯一、必需字段完整（含 `conservation_level`）、保育等级取值合法、每条至少一个 `[[bird.source]]`、照片数据的 species 必须能反查到条目、`bird_series` 必须匹配照片数据中至少一条 series、每个等级必须有 `bird_conservation_*` i18n 文案；灯箱壳内嵌 `data/birds.toml` JSON 供 `lightbox-bird.js` 按 id 取用，保育等级文案由注册表按唯一等级清单生成（`data-labels` JSON，shell/JS 不再逐级硬编码），照片卡片与灯箱壳共用注册表返回值

## 页面结构

### 1. 首页 `/`
- **畫冊封面（2026-12-19 精修）**：首頁 `.home-cover` 雙欄網格（左 5fr 題記 + 右 7fr 輪播，欄距 φ × --space-2xl）：左側含粗體主標題（寬屏 `3em`）、副標題（正文級小字，與主標題強對比）、四項可點擊統計連結（作品→`/archives/`、分類→`/categories/`、系列→`/series/`、日誌→`/journal/`，數字等寬體、hover 朱砂）；右側 `.carousel` 圖版框 `3:2`、照片 `object-fit: cover` 統一裁切對齊，淡入淡出輪播（無 Ken Burns），圖下小字圖注（左側襯線標題、右側拍攝地點與 `YYYY.MM.DD` 日期，`--font-meta` / `--font-mono`，同為 `--size-xs` 淡墨小字，單行隨輪播切換），圓點進度在圖注下方右側
- **轮播筛选**：首页轮播只取 `featured = true` 且横构图（`width >= height`，缺宽高不纳入）的照片，按展示顺序取前 `carouselCount` 张；`utils/carousel-photos.html` 为轮播与 `hero-preload.html` 首图预加载的唯一候选口径
- **轮播响应式图片**：`[params.imageSizes].carouselWidths`（默认 640/960/1280/1920）生成 `srcset` + `sizes="(min-width: 769px) 58vw, 100vw"`；首图为 `<picture>`（AVIF / WebP source）+ img 回退，eager/fetchpriority 与 hero-preload 的 AVIF `imagesrcset` 同候选；其余 `data-src`/`data-srcset` 按需加载，左右邻居在 `requestIdleCallback` 空闲预取（1.5s 兜底），首屏不再同时拉 3 张 1920 图；AVIF 兜底同时改写 `srcset`
- **編輯式標題系統**：首頁區塊標題 `.home-section-head` 僅保留左標題與右側靠邊等寬大寫英文索引（無序號），「查看全部」移到卡片區下方右對齊（`.home-section-foot`）；其他頁面頁頭 `.photo-page-header` / `.journal-head` 只保留居中標題、描述與計數（照片列表頁頭計數為「共 N 張照片」），不加編號或英文索引；分類/系列卡片顯示等寬朱砂序號與等寬張數（`N 張`）、標題 600 粗體，與詳情頁底部 `.related-cards` 卡片共用同一 partial 與樣式；所有標題字距收緊（主標題 0.03–0.04em、卡片標題 0.04em、圖注 0.02em）
- **顶部导航栏**：固定纸面实底 + 髮絲底線（無透明漸變/毛玻璃/投影）；页面留白由 `--header-height` 提供
- **分类卡片网格**（`categories-grid`）位于轮播图下方、下拉后可见：滚动进入视口时交错渐入（60ms/张）
- 分类卡片直接取 `categories` 分区（`site.GetPage "categories"`）下的四个分类生成，不按顶层目录枚举；每个卡片显示封面图、分类名、照片数量（上圖下文樣式，见下）；封面默认取该分类最新一张横构图作品（`[params].categoryCover = latest-landscape`，可切 `custom`）
- 卡片按各分类页 front matter 的 `weight` 排序（当前 2–5；注意 Hugo `ByWeight` 将 0 视为无权重、排最后）
- **分类/系列卡片为上圖下文样式**（2026-12-19 精修；2026-12-22 文字與間距改隨封面寬度流體縮放）：封面图统一 3:2 比例（`object-fit: cover` 裁切）在上、标题（衬线 600、字距 `--tracking-4`）与張数/詩句行在下，图与标题间无分隔线；悬停仅标题转朱砂、图片 `scale(1.02)`；`.card-grid` 欄距/行距為流體 `--grid-gap` / `--card-row-gap`；卡片內文字與間距由 `.card-grid` 的 `--card-title-size` / `--card-meta-size` / `--card-info-gap` / `--card-info-row-gap` 按 `min(100vw, --container-width)` 與實際列數分段線性縮放（`data-cols` 與 JS 欄數／20px 升檔滯回同刻切換，CSS 媒體查詢僅無 JS 降級），基準為寬屏三列最大卡片寬（約 366px）的標題 19.2px / 辅助文字 11.1px / 圖文間距 16px / 項間距 12px；不使用 cqi/container queries（移動端兼容性不穩），詩句上距 `--space-xs` 隨流體字號的 em 縮放
- **首页分类/系列区块卡片上限**：三列区间（≥769）只显示前 3 张、两列区间（501–768）前 4 张、单列区间（≤500）前 3 张——超出部分由 CSS `nth-child` 隐藏（卡片仍渲染在 HTML、同时移出 Tab 序与读屏；JS 接管列数后写 `data-cols`，第 4 张显隐跟随实际列数（含升档滞回），无 JS 时由媒体查询降级；选择器作用于 `:is(.home-section, .related-cards)`（分类/系列详情页底部「其他」卡片沿用同一上限，标题行右侧同款「查看全部」文字链跳 `/categories/`、`/series/`），目录页同用 `.card-grid` 但不受影响）；第 4 张卡片跨断点进出带 0.2s 淡出/淡入——`display` 用 `allow-discrete` 过渡（过渡结束才真正 `display:none`）+ `@starting-style` 补入场起始透明度，行数变化本身仍在该淡出结束瞬间完成，减弱动态时由全局兜底归零；区块标题右侧新增文字链入口「查看全部分類」「查看全部系列」（muted 小字 + chevron，hover 强调色）（i18n `home_more_categories` / `home_more_series`），与标题同排（`.home-section-head`）指向 `/categories/`、`/series/`
- **首頁「日誌」區塊**（2026-12-19，位於系列組照下方）：區塊標題「日誌」+ 右側等寬英文索引 `Journal`；桌面雙欄等分 5fr / 5fr、欄距 φ² × `--space-2xl` × `--ratio-modular`（約 86.9px；窄屏 ≤768 上下堆疊、行距 φ × `--space-2xl` 約 44.7px）；內容字號較原設計整體降一級 modular（÷1.2），全部不超過區塊標題「日誌」的 `--size-lg × φ`（約 31px）——左欄為 `[params].homeJournalFeatured` 指定 slug 的日誌概覽（標題在左、`--size-base × φ` 約 25.9px，`YYYY.MM.DD` 日期在右 `--size-xs`，純文本摘要截斷 220 字、`--size-sm` 行高 `--leading-reading`、首字下沉朱砂 3em、「閱讀全文」保持 `--size-sm`（與「查看全部」一致）），未設定/找不到時回退最新一篇；右欄最新五篇日誌（自動排除左欄該篇避免重複），直接復用 `/journal/` 歸檔列表樣式與順序（標題在左、`--size-base` 16px，`YYYY.MM.DD` 等寬日期在右 `--size-xs`，行距改用行內上下對稱留白（16px / 14px 抵消字形基線下沉，視覺等距）、無額外 gap，首行不加上留白與左欄標題頂部齊平，髮絲線與 hover 朱砂；左欄「閱讀全文」由 flex 推至與右欄最後一篇底部對齊；列表最小高度為 5 行（不足五篇保留五篇空間）；區塊右下角 `.home-section-foot`「查看全部」（`--size-sm`）指向 `/journal/`；首頁區塊標題不帶錨點連結（日誌正文錨點保留）

### 2. 歸檔 `/archives/` 及分类页 `/scenery/` 等
- 瀑布流照片展示
- 组照封面与内页一律作为普通卡片展示（不渲染系列图标/徽章），点击触发 Lightbox；系列入口由导航与系列页承担
- **页面底端「其他分類/系列」入口**（分类详情页与系列详情页共用 `related-cards.html`）与首页完全同款：`.home-section-head`（左標題/右等寬英文索引）+ 同款 `.card-grid` 卡片 + 卡片下方右對齊 `.home-section-foot`「查看全部」，無頂部分隔線；3:2 統一比例封面、標題/張數/詩句與內邊距一致，封面按 `imageSizes.category`（1000）取圖；换列 FLIP 与滞回由 `collection-grid-flip.js` 统一接管（档位只读 `--layout-tier`/`--layout-tier-exit`，并监听 `orientationchange`）
- **面包屑已移除**（全站）

### 2.5 归档页筛选（仅 `/archives/`）
- 左對齊雜誌文字索引（`作品範圍 / 拍摄年份 / 拍摄地點 / 作品類型`；2026-12-19 去掉多層髮絲橫線，維度各佔一列左對齊）：等寬小字維度標籤 + 襯線選項，激活態朱砂文字 + 圓點標記（無下劃線），單維度內保留橫向滾動與邊緣漸隱；可组合，默认全部；範圍选项为 `featured / landscape / portrait`（精選/橫構圖/豎構圖，可与年份等维度组合）
- 年份/地点/类型选项从网格渲染集（`$gridPhotos`，含组照内页——与卡片 data 属性同源）推导：年份降序、地点/类型按照片数降序；类型显示中文标题（風光/人文/花木/動物，分类页经 `site.GetPage (printf "/categories/%s" ...)` 绝对路径取标题）
- 早于 `params.yearMergeBefore` 的年份合并为一个「<分界年> 前」档（标签显示分界年本身，如分界 2024 → 「2024 前」、覆盖 2023 及更早；data-value `before-<分界年>`、`archive-filter.js` 按数值区间匹配；0/缺省不合并），与拍攝檔案頁年度走势共用同一配置
- 每组横向滚动（窄屏）+ 左右渐隐遮罩（深度分别随已滚动距离 / 右侧剩余可滚动距离连续变化：两侧各 48px 内由无渐隐平滑加深到满格，滚到对应端点时该侧完全消失）；切换后选中项自动滚入可视区
- **任何筛选状态都按整页容器渐进加载**：`restartMasonryGrid` 重启网格（集合外隐藏、集合内重建整组行计划与页面高度、先揭示当前视口内的行，之后滚动逐行补载）；无匹配显示空状态文案
- URL 同步（`pushState`；加载恢复/过期参数清理走 `replaceState`）：`?s=` 範圍、`?y=` 年份（合并档值形如 `before-2024`）、`?l=` 地点英文 slug（= 足迹页文件名，如 guangdong/japan）、`?c=` 类型；默认值不写入；直接打开带参链接 / 浏览器后退自动恢复筛选
- 维度开关由 `hugo.toml` 的 `[params.galleryFilters]` 控制（scope/year/location/category；模板缺省仅 year，站点当前开启 scope/year）
- 照片卡片带 `data-scope/year/location/category` 属性驱动匹配（`data-scope` 为 `featured`/`landscape`/`portrait` token 列表，精選与构图方向可并存）；地点按钮 data-value 存 slug、匹配用按钮中文文本

### 3. 组照合集 `/series/` 及详情页 `/series/{name}/`
- 列表页展示所有组照封面；卡片排序 = 各系列全部照片（含内页）拍摄时间最大值降序——刚更新过最新照片的系列排最前，同刻按系列名升序（首页「系列」区块与详情页「其他系列」同源同序，共用 `series-cards.html`）
- 详情页直接按照片数据的 `series` 字段取图（含内页），按展示顺序（分片内条目顺序，手动调序优先）排列，与其他瀑布流一致；无需 front matter `photos` 列表，不支持自定义系列内顺序
- 构建期校验：每个系列 `is_cover` 恰好 1 张；`series-url.html` 找不到同名内容页时 errorf（不再回退 urlize 死链）
- **觀鳥記錄子頁 `/series/birdwatching/stats/`**（2026-12-22）：內容頁 `content/series/birdwatching/stats.md`（`layout = "birding"`，模板 `_default/birding.html`），觀鳥系列 front matter 以 `statsPage` 指向該頁，系列頁在瀑布流上方渲染 `.series-data-link` 入口列（底部虛線、hover/focus 轉強調色），不進導航欄。構建期由 `partials/utils/birding-data.html` 聚合全站照片與 `data/birds.toml`：記錄口徑 = 拍攝日期（YYYY-MM-DD）+ `place`（缺失回退 `location`）+ `species` 唯一組合，同一天、同一地點、同一鳥種無論多少張照片只記 1 條，照片數另計；僅統計帶有效 `species` 且主體清晰、可辨識鳥種的照片，失焦或距離過遠而無法辨識者不計入。頁面聚合為零 JS，時序面板以 `.birding-charts` 純 CSS 兩列網格呈現（不觸發拍攝檔案頁 `about-stats` JS）；僅統計原則浮窗由 `birding-rule-help.js` 處理開合（點擊觸發鈕開關、點擊空白處或 Esc 收起並歸還焦點、opacity 淡入淡出，`prefers-reduced-motion` 直接切換）。雜誌式章節頁依序呈現：總覽（鳥種與記錄/觀鳥日/地點/照片四項等寬統計數字，統計原則收於問號浮窗，區塊無底線）、鳥種名錄（按分類排序，目科屬分隔符不帶空格、學名斜體襯線，行內常顯去重觀測記錄，寬屏兩列/窄屏單列）、年度與月份時序（年度/月份標籤 LXGW、年度右對齊、零記錄月份保留佔位）、觀鳥地點（首見日期等寬次要色）；除總覽外章節標題沿用首頁頂線樣式；樣式 `pages/_birding.scss`，文案全走 i18n

### 3.5 拍攝日誌 `/journal/` 及 `/journal/{slug}/`
- **列表頁**：`/journal/` 為按年份分組的歸檔列表（標題「日誌」，參考博客歸檔頁：標題 + 右側 MM.DD 日期（月/日零填充、JetBrains Mono 等寬右對齊），虛線分隔，懸停時分隔線與標題文字轉強調色；年份標題帶生肖，直接顯示，不做滾動入場），頂欄「日誌」直接進入；不再有總覽、標籤、歸檔子頁，舊 `/journal/archives/` 不保留（本站不做重定向）
- **文章頁**：正文 42em 居中單欄；左右留白 = 42 / φ² ≈16.044em（欄寬 : 單側留白 = 2.618 : 1），布局寬 ≈74.09em；可用寬度不足時留白按寬度收縮、最小 1em；標題/日期居中在頁外（無底線），正文無卡片；無目錄、側欄、標籤；H1 `--size-4xl`（2.48832em）/ h2 `--size-2xl`（1.728em）/ h3 `--size-xl`（1.44em）/ h4 `--size-lg`（1.2em）；正文行高 `--leading-reading`（2）、正文段落/列表/引用兩端對齊（`text-align: justify` + `distribute`，末行自然）；日誌詳情頁首段首字下沉（`::first-letter` 3em、行高 `calc(--leading-reading × --space-base / 3)`、上下右邊距 `--space-base / 3`，佔兩行；由 `.journal-page.has-drop-cap` 控制，文章 front matter `dropCap = false` 可關閉；關於本站不套用）；列表以 `list-style: revert` 恢復瀏覽器默認圓點/數字與嵌套樣式，左縮進 2em、引用霞鶩文楷、圖片圖注走 `--font-meta`（Glyph Correction + 霞鶩文楷）與 `_default/_markup` render hook（日誌與關於本站正文共用；標題錨點、圖片 figure/圖注均生效）；文章 front matter 保留 `title`/`date`，可选 `dropCap = false` 关闭首字下沉（默认开启，缺省或 `true` 保持）；`series`/`tags`/`photos` 均不设，照片引用只由正文图片决定；文章底部为上一篇/下一篇导航（按 `/journal/` 列表日期倒序，上=较新、下=较旧）；正文图片走与照片卡一致的加载策略：可直接写照片数据同款的 `/images/...` 短路径，或同一 `imageCDN` 的完整 URL——按文件名匹配照片数据后经 `imageCDN` 管道缩放（`imageSizes.journal` 1344、AVIF、`?v=` 内容哈希），渲染 64px 模糊 LQIP 占位、`width/height` 预留比例、`data-src` 懒加载与 `slowFadeIn` 显形；外部 URL 保持普通 img。正文普通連結若指向站內照片（`[文字](/images/photos/照片.jpg)` 或同一 `imageCDN` URL，按文件名命中照片數據）由 `_default/_markup/render-link.html` 改寫為 `/archives/?p=<slug>` 深鏈並帶 `data-photo-preview`（`imageSizes.gallery` 縮圖）與寬高，懸停/聚焦時 `photo-link-preview.js` 顯示固定定位小浮窗預覽（`_photo-link-preview.scss`，首次懸停才加載、視口邊緣鉗制、不攔截點擊），點擊經 SPA 進入歸檔頁並由 `?p=` 開燈箱；照片連結同樣計入燈箱「日誌引用」反查
- **標籤**：標籤 taxonomy、標籤目錄、term 頁、文章/列表標籤全部移除
- **內容結構**：`content/journal/_index.md`（列表頁，`title = "日誌"`、`layout = "archive"`）+ 每篇 `<slug>.md`（`title`、`date`、可選 `description` / `dropCap` 等）；樣式單源 `pages/_journal.scss`

### 3.6 評論（Waline）
- 僅在具體分類頁（`/categories/<key>/`）、具體系列頁（`/series/<slug>/`）、觀鳥記錄子頁（`/series/birdwatching/stats/`）、日誌文章頁（`/journal/<slug>/`）、關於本站（`/about/`）、友鏈（`/friends/`）、具體地區頁（`/footprint/<slug>/`）、全部照片（`/archives/`）與拍攝檔案（`/exif/`）渲染懸浮評論入口（`components/comments.html`）；首頁、`/categories/`、`/series/`、`/journal/` 目錄頁與足跡總地圖（`/footprint/`）不渲染
- 懸浮按鈕與返回頂部同款圓形、固定右下並位於其上方；點擊打開右側抽屜面板 + 遮罩。`comments.js` 首次打開才動態注入 Waline CSS（等待樣式表 `load` 完成後再 `import @waline/client@3` 初始化，避免首幀未套樣式散亂；失敗時清除緩存並可重試）（惰性加載，不點按鈕不請求 Waline 資源，`path` 取 `location.pathname`）；關閉保留實例，SPA 換頁在 `initPageModules` 中銷毀舊實例與狀態；支援 Esc / 遮罩 / 關閉按鈕，鎖定背景滾動，`role="dialog"` / `inert` 焦點管理
- 配置 `[params.waline]`：`enable`、`serverURL`、`lang`、`emoji`、`commentSorting`、`meta`、`requiredMeta`、`login`、`pageSize`、`imageUploader`、`highlighter`、`search`、`copyright`；`locale` 暱稱/郵箱/佔位文案走 i18n（`waline_nick` / `waline_mail` / `waline_placeholder`）；Waline `dark: 'html[data-theme="dark"]'`，CSS 變量映射到站點 token（`--waline-color`、字號、底色、邊框、禁用色等）；面板與表單控件統一繼承站點正文字體、代碼用 `--font-mono`，圓角壓平為直角（顯式 `border-radius: 0` 覆寫 Waline 自帶圓角）；登入後頭像/登入資訊與評論框間距用 `margin-inline-end: --space-sm` 分隔；評論區圖片關閉全局 `img[loading="lazy"]` 模糊漸清（避免表情面板整片模糊）
- 層級：按鈕 `--z-back-to-top`（990）；面板/遮罩 `--z-comments`（1010）高於頁頭、低於燈箱（9999），燈箱打開時不會蓋在燈箱之上

### 3.7 關於本站 `/about/`
- 頭像使用透明底 `icons/avatar.svg`（`[params.author].avatar`，區別於保留白底的瀏覽器 `favicon.svg`），關於頁以 CSS mask 取圖案輪廓、`background-color: var(--color-text)` 著色，隨明暗主題切換墨色/淺色，無白底與外框；作者名 `.about-name` 為頁面唯一 h1；正文複用日誌渲染

### 3.8 友鏈 `/friends/`
- 導航欄「友鏈」入口；頁面沿用文章頁 `.journal-shell` / `.journal-layout` / `.journal-article-column`（內容欄寬 42em），標題用全站 `.page-title`、頁頭描述用 `.page-description`，正文小標題沿用 `render-heading.html` 錨點；頁面開啟懸浮評論；資料由 `data/friends.toml`（`[[items]]`，`name / url / avatar / hash / description`）提供；頭像存於 OSS `images/friends/`，`avatar` 只寫相對路徑 `/images/friends/<stem>.png`、另存 PNG 內容哈希 `hash`，模板經 `utils/picture.html` 按 `imageCDN` 拼接 AVIF/WebP srcset 並以 `?v=` 失效快取；本機來源頭像放 `tools/friends/avatars/`（已 gitignore），由 `tools/friends/upload-avatars.py` 轉為保留透明底的 PNG 並上傳／回寫 avatar 與 hash
- 友鏈卡片 `.friends-list`：寬屏 2 欄、≤768px 單欄；每列方形頭像（`--avatar-sm` 4em、`object-fit: cover`，經 `utils/picture.html` 按 `imageSizes.friendAvatar`（64/128/192）輸出 AVIF/WebP srcset，`sizes="4em"`）+ 襯線站名 + 霞鶩文楷描述（省略號截斷）+ 底部虛線，hover/focus 站名與虛線轉朱砂；卡片 `picture` 保持 `display: block; flex: none`（避免 `display: contents` 令 `<source>` 成為 flex 子項而多出左側 gap），頭像與文字間距 `--space-base`；外鏈新視窗打開（`noopener noreferrer`）；正文申請方式複用 `.journal-content`，樣式 `pages/_friends.scss`

### 4. 足迹 `/footprint/` 及地区页 `/footprint/{slug}/`
- **足迹世界地图**：自绘 SVG 等距圆柱投影（零外部库/瓦片），视图 = 照片点迹 ∪ **有照片省份的完整包围盒**（省份完整可见；海外国家不并入包围盒）；**省份/国家为独立填充区块**（高精度省/国填充 + 描边；高精度区块用单层深色实色，边缘即高精度轮廓；低精度陆地填充与描边在省/国区域内由 mask 挖掉、区域外保留低精度海岸线，两套线在边界处直接衔接，无缺口；海外国家主岛（跨度 >2° 且落在国界 bbox 内）的低精度填充与描边整条隐藏，由高精度国界提供轮廓；实心小岛保留填充和描边，长条/退化 sliver 整条不绘制（保留小岛轮廓、消除东海的细直线闭合轮廓）；悬停/聚焦提亮、点击跳转地点详情页；无照片地区 pointer-events none）；全部照片坐标形成**点迹**（光环为 `--color-accent` 径向渐变辉光 + 核心两层、纯展示）；鼠标/触控笔悬停与键盘聚焦显示弹层（地名/张数/年份跨度），**触屏不显示弹层、点按直接跳转地点详情页**（footprint-tooltip.js 按 pointerType 判定）；区块须声明 `cursor: pointer`（iOS 只向可交互或 cursor:pointer 元素派发 click）；陆地/省界/国家几何静态数据 + 同源 fetch 记忆化（失败降级为网格+点迹）；IntersectionObserver 懒加载（rootMargin 600px）；`prefers-reduced-motion` 完整降级；纸面直角边框框架（内容裁剪到 viewBox，区块宽度与导航栏一致）
- 照片坐标字段：照片数据可选 address/lat/lng——原图自带 EXIF GPS 时预处理管线直接写 lat/lng（度分秒转十进制度 6 位小数、S/W 取负；缺 ref/值、越界、(0,0) 视为无坐标留空，2026-11-19）；仍缺坐标的条目再由 address 经 `tools/geocode/geocode-photos.py` 高德地理编码生成（key 走环境变量 AMAP_KEY 或 tools/geocode/config.json）；**lat/lng 用于足迹地图点迹**（详情页小地图已取消）；geocode 兜底口径：仅「无结果/网络异常」落 Nominatim——**key/配额类错误（infocode 1000 前缀）不落兜底、中止循环**（境外服务解析境内中文地址不可靠、会污染坐标）
- 地点注册表唯一实现：`layouts/partials/utils/location-registry.html`（Title → slug/URL，画廊筛选与足迹页共用；坐标不再输出，地图点迹用照片 lat/lng）
- 桌面端地图左栏 + 右侧地点预览面板（点击地块/点迹更新面板，整块链接进地点详情页）
- 地区详情页使用瀑布流展示

---

## 模板规范

- **SVG 图标统一管理**：所有 SVG 图标必须定义在 `data/svg.toml` 中，模板通过 `{{ $.Site.Data.svg.xxx | safeHTML }}` 引用，**严禁在 HTML 模板中直接硬编码 `<svg>` 标签**
- 新增图标时先在 `svg.toml` 添加定义（含 `xmlns`、`viewBox` 等完整属性），再在模板中引用
- **共享数据管线用 partial**：`utils/photo-sorted.html`（展示顺序）、`utils/location-registry.html`（地点注册表）、`utils/camera-name.html`（机身商用名映射）、`utils/birding-data.html`（觀鳥記錄去重聚合）——新模板不得重复实现
- **页面骨架单源**：页面头与空状态骨架用 `components/page-header.html`（全站照片栏目）、`journal/list-head.html`（日誌列表类页面）、`components/empty-state.html`（2026-10-18 自 13 处复制收敛；日誌页头 2026-12-06 收敛），新页面不得复制骨架；`page-header` 的标题/描述/计数居中，标题字号/字重与日志页一致（`--size-4xl` / 600），描述（分类/系列诗句）与计数统一为 LXGW（`--font-meta`）+ `--size-sm` + `--color-text-muted`；页头不画标题底边线（2026-12-22）；页头纵向节奏与日志页统一：顶部留白 φ × `--space-4xl`、标题下总留白 `--space-4xl`（约 φ:1），内容容器不再叠加顶部留白（`.masonry-container` / `.series-photos` / `.section-grid` / `.about-stats-body` / `.birding-body` / `.footprint-layout` 顶部内边距为 0，`.journal-head` 不再叠加 margin-bottom），照片页与日志页标题顶部队齐；正文内容底边距为 φ × `--space-4xl`（约 64.4px），加页脚 `margin-top` `--space-4xl` 后页尾留白约 104.2px（底边距 : 页脚 margin ≈ φ:1）
- **灯箱壳分块**：`lightbox-shell.html` 只保留容器骨架（图片区/面板底栏/箭头/缩略图条/气泡容器），顶栏、地点日期+EXIF、图像分析、觀鳥圖鑑拆为 `components/lightbox-{topbar,meta-exif,analysis,bird}.html`；区块开关 `lbCfg` 与鸟种注册表经 dict 传入分块
- **瀑布流网格单源**：照片网格标记与卡片循环统一由 `components/masonry-grid.html` 渲染；日誌列表统一由 `journal/archive-list.html` 渲染，新列表页不得复制骨架
- 页面注入 JSON 数据用 `<script type="application/json">` + `jsonify | safeJS`（Hugo 会把 script 内容转义成带引号字符串，漏 safeJS 会导致 JSON.parse 得到字符串）
- 构建期 `errorf`/`warnf` 文案同样走 `i18n`（`error_*` 键），分隔符走 i18n（`list_separator` / `error_list_separator`）；模板里不拼中文标点或句子

---

## JS 模块

- DOM 元素不承载模块状态：跨模块用导入 API / CustomEvent，模块内状态用 WeakMap / WeakSet（网格、图片就绪标记、背景层、图表骨架/补间缓存等）；不再挂 `_xxx` 下划线属性

| 文件 | 功能 |
|---|---|
| `main.js` | 入口，DOMContentLoaded 统一初始化；全局模块只跑一次，页面模块按入口按需加载 |
| `entry-loader.js` | 页面级入口按需加载：读 `#js-entry-urls` 的指纹 URL、注入脚本、失败可重试 |
| `entries/*.js` | 按页/按需入口（list/home/map/about/lightbox，以及灯箱内按需的 lightbox-analysis/lightbox-bird）：打包对应模块并注册到 `window.__pfEntries` |
| `lightbox-boot.js` | 灯箱懒启动：首次点击/`?p=` 深链时并行加载灯箱样式、fetch 骨架页、加载灯箱入口并重放点击；鼠标 `pointerover`、触屏/触控笔 `pointerdown` 时预启动；失败重试 |
| `lightbox-bridge.js` | SPA 导航关闭灯箱的薄桥：经 window 派发 `pf:lightbox-close` CustomEvent，灯箱入口监听；跨 bundle 且不占用全局属性 |
| `archive-filter-params.js` | 筛选 URL 参数键单源（核心 bundle 与 list 入口共用） |
| `masonry.js` | 网格引擎：整组行计划与完整页面高度、首屏可见窗口 + 下拉逐行补载（刷新恢复只揭示视口行、所有补行走串行队列一次建立一行、已渲染行保留）、等高两端对齐行布局（数学部分见 `masonry-layout.js`）、档位判定（CSS `--layout-tier`/`--layout-tier-exit` 单源 + 高度变化补行）、resize 重排（同档缩放 + 锚点补偿）、`?p=` 深链直接渲染目标行、缺宽高照片 load 后按自然比例自愈；跨档 FLIP 见 `masonry-flip.js`，筛选重启见 `masonry-filter.js`，网格状态单源见 `masonry-state.js` |
| `masonry-flip.js` | 跨档位重排 FLIP：旧行计划几何/视口矩形捕获、Invert/Play、内联样式清理、滑出视口的临时行延迟收回；不反向 import masonry.js |
| `masonry-filter.js` | 筛选切换/清空重启：120ms 淡出衔接、连点作废旧重启、`restartPromise` 供 `?p=` 深链等待；行计划重建经注入的 `rebuildPlanState` 完成 |
| `masonry-state.js` | 瀑布流网格状态单源：WeakMap（全局 Symbol 在 list/lightbox 入口间共享）保存行计划、渲染队列、档位与筛选重启等；外部模块经 `getPlanItems` / `getGridGeneration` / `getRestartPromise` / `getOriginalOrder` 读取 |
| `masonry-layout.js` | 瀑布流排版纯函数（零 DOM）：`rowHeight` / `getTargetRowHeight` / `partitionRows` / `planRowHeight` / `shouldFillLastRow` / `rowCellWidth`（等高两端对齐行） |
| `archive-filter.js` | 全部作品筛选：左對齊文字索引、URL 同步（pushState）、按窗口重启 |
| `footprint-map.js` | 足迹世界地图：等距圆柱投影、省/国区块、点迹/弹层/懒加载；三份几何数据并行拉取、失败分别降级；SVG 图层构建在 `footprint-map-render.js` |
| `footprint-map-render.js` | 足迹地图首次构建的 SVG 图层（网格、点迹、陆地填充/描边、省国区块、高精度 mask、弹层容器） |
| `footprint-map-data.js` | 地图几何与省/国名数据 fetch/记忆化 |
| `footprint-geometry.js` | 地图投影/包围盒等几何工具 |
| `footprint-tooltip.js` | 地图弹层（pointerType 门控） |
| `lightbox.js` | 灯箱入口、全局点击委托与分析面板编排 |
| `lightbox-switch.js` | 灯箱打开/切图/关闭状态机与滑入滑出管线（监听/定时器经 `lightbox-lifecycle` 命名组注册，begin() 换代清理）；主图展示源见 `lightbox-display-src.js` |
| `lightbox-display-src.js` | 主图展示源：窄屏降档、断点升级（只升不降）与 AVIF 兜底回退；与切图共享 lifecycle，升级组随 open/close 换代作废 |
| `lightbox-lifecycle.js` | 灯箱异步生命周期：AbortController + epoch 统一登记监听/定时器、按组清理与代次校验 |
| `lightbox-open-zoom.js` | 首开/关闭 FLIP 缩放浮现（与 `lightbox-magnify.js` 的主图放大区分） |
| `lightbox-backdrop.js` | 灯箱背景层：当前作品缩略图模糊铺底（层栈/淡入淡出/剪枝） |
| `lightbox-collection.js` | 作品收集（按行计划覆盖当前页面全部照片，含未渲染卡片）与邻居预载缓存 |
| `lightbox-strip.js` | 底部缩略图条：集合构建、当前项高亮/自动跟随、点击切图、横向滚轮 |
| `lightbox-autoplay.js` | 灯箱自动播放与顶部时间进度条：播放/暂停、主图加载完成后才计时、手动操作停止、后台暂停、末张循环 |
| `lightbox-counter.js` | 灯箱当前照片编号：001 / 050 格式化、i18n 标签、随集合索引更新 |
| `lightbox-fullscreen.js` | 灯箱真全屏：Fullscreen API、沉浸布局切换、Esc/系统退出同步、全屏闲置隐藏控件、API 不可用降级 |
| `lightbox-magnify.js` | 主图缩放：放大镜/滚轮/双指捏合（1×–4×）、拖动平移与钳制、面板/缩略图条隐藏、缩放过渡 |
| `lightbox-swipe.js` | 触屏水平滑动切图 |
| `lightbox-drawer.js` | 窄屏底部抽屉：展开/滚动模型、触底箭头重判与自动滚底；全屏中手势/重算挂起、退出重算；内容回滚动画由 `lightbox-drawer-scroll.js` 提供 |
| `lightbox-drawer-scroll.js` | 灯箱抽屉滚动控制：内容回滚动画（rAF + CSS ease 牛顿迭代；取消时完成到目标并停止原生平滑滚动）与窄屏自定义滚动条（位置/滑块更新、轨道点击与滑块拖动） |
| `lightbox-meta.js` | 灯箱元信息行渲染 |
| `lightbox-analysis.js` | 分析数据拉取/缓存/schema 校验/代次守卫与渲染编排（独立 entry，首次展开分析才加载；URL/预取口径见 data 模块） |
| `lightbox-charts-paint.js` | 图表绘制层（纯渲染）：曲线派生、直方图/区域尺/色卡/饱和度/色相 SVG 绘制与补间 |
| `lightbox-analysis-data.js` | 分析结果 URL 与预取（只拉 JSON、不加载渲染器；渲染器同样用其 URL 口径） |
| `lightbox-analysis-section.js` | 分析区开合与触发行；桌面收起居中补偿经共享 helper |
| `lightbox-analysis-help.js` | 图表说明气泡：问号按钮开合、fixed 定位与视口钳制、滚动/resize 跟随、Esc 与外部点击收起 |
| `lightbox-panel-compensation.js` | 灯箱详情区收起居中补偿（图像分析与觀鳥圖鑑共用：冻结 is-fit、transform 下滑、翻转残余补偿） |
| `lightbox-collapsible.js` | 灯箱可折叠区块共用控制（觀鳥圖鑑 / 日誌引用）：slot 存在性、开合 aria/inert、焦点移出与归还、窄屏锚定、桌面居中补偿与收尾定时器 |
| `lightbox-bird.js` | 觀鳥圖鑑（独立 entry，首次遇到鸟种照片才加载）：species 查表填充分类/分布/棲息/習性/資料來源、缺资料空状态；开合/焦点/补偿由 `lightbox-collapsible.js` 管理 |
| `lightbox-journal-refs.js` | 日誌引用列表：按照片 slug 从构建期反查表取全部引用文章，详情栏末尾折叠区展示小圆点/标题/日期链接；开合/焦点/补偿由 `lightbox-collapsible.js` 管理 |
| `lazy-load.js` | 图片懒加载（data-src 模式） |
| `mobile-nav.js` | 移动端导航：汉堡菜单切换 |
| `nav-dropdown.js` | 宽屏下拉菜单 |
| `back-to-top.js` | 返回顶部按钮 |
| `theme-toggle.js` | 明暗主题切换 |
| `carousel.js` | 首页轮播：srcset 响应式、首图 eager/邻居空闲预取、自动播放、圆点、箭头 |
| `collection-reveal.js` | 分类/系列卡片：滚动进入视口交错渐入（IntersectionObserver，换页拆线） |
| `grid-tier.js` | 按 CSS 档位观察网格的共用骨架（ResizeObserver rAF 节流、orientationchange 复核、SPA 旧网格清理；拍摄档案统计与卡片网格共用） |
| `about-stats.js` | 拍攝檔案頁统计条与换列瞬时切换（不做尺寸/缩放/淡入淡出动画；文字按最终布局重排，不变形、不重叠、无回弹；断点内自然重排；观察器骨架用 `grid-tier.js`） |
| `collection-grid-flip.js` | 分类/系列卡片网格换列 FLIP（`.card-grid` 统一接管，列数随 CSS 档位；观察器骨架用 `grid-tier.js`） |
| `journal-anchor.js` | 日誌/關於本站/友鏈正文小標題錨點：全局委托点击，与返回顶部同款原生平滑滚动（减弱动态直跳）、按 `scroll-margin-top` 预留导航高度并更新 hash；按锚点左缘与导航左缘的实际几何切换左右（无 JS 时 ≤768px 降级）；觸屏（hover: none）錨點預設隱藏，點擊標題後顯示、點擊錨點或他处收起 |
| `birding-rule-help.js` | 觀鳥記錄頁「統計原則」浮窗：全局委托點擊問號開合、點擊空白或按 Esc 收合；開合 opacity 淡入淡出（與燈箱圖表說明同款，減弱動態直切） |
| `photo-link-preview.js` | 日誌照片連結懸停預覽：委託 `pointerover`/`pointerout`（另含 focusin/focusout）在 body 單例固定浮窗顯示 `a.journal-photo-link[data-photo-preview]` 的縮圖（首次懸停加載、視口鉗制、避開固定頂部導航欄——上方空間不足時翻到連結下方、滾動/縮放收起，觸屏跳過） |
| `code-copy.js` | 正文程式碼複製按鈕：每次頁面初始化為 `.journal-content pre` 包裹 `.code-block` 並注入右上角按鈕（文案讀 `#js-entry-urls` 的 i18n data 屬性），複製時剔除 Chroma `.ln` 行號、成功顯示「已複製」1.6 秒；觸屏（hover: none）預設隱藏，點擊代碼區塊才顯示、點擊區塊外收起 |
| `comments.js` | Waline 懸浮評論面板：只在具體分類/具體系列/日誌文章/關於本站/友鏈/具體地區/全部照片/拍攝檔案頁的 `.comments-root` 綁定開合；首次點擊按鈕才動態注入 Waline CSS 並等待 `load` 後 import client 初始化（`path = location.pathname`，不點擊不請求 Waline 資源）；SPA 換頁在 `initPageModules` 銷毀舊實例並復位（Esc/遮罩/關閉按鈕、滾動鎖、背景 inert 與面板內 Tab 焦點陷阱） |
| `avif-fallback.js` | AVIF→WebP 兜底 |
| `page-transition.js` | SPA 页面切换：先 fetch、淡出淡入、节点导入替换主内容（保留 JSON/JSON-LD 数据脚本、移除可执行脚本与 on* 内联属性）、History API；`syncHead` 同步页面级 meta/canonical/OG/Twitter/RSS+Atom alternate 与 JSON-LD（等宽字体样式表已全站装载，无需换页补注入）；顶部进度条由 `page-progress.js` 提供 |
| `page-progress.js` | SPA 导航顶部进度条：惰性创建 DOM、宽度模拟推进、完成后淡出收起；连续导航作废旧收尾定时器 |
| `sw.js` | Service Worker（PWA 离线缓存；哈希资源/分析 JSON/地图几何 SWR） |
| `breakpoints.js` | JS 断点单源：`BP_DESKTOP_MIN` / `BP_LIGHTBOX_NARROW` + `readLayoutTiers()`（读 CSS 档位变量） |
| `flip.js` | FLIP 常量与四件套：`FLIP_DURATION/TRANSITION`、`clearFlipInline` / `recordFlipRects` / `resetFlipFinish` / `scheduleFlipFinish` |
| `utils.js` | 共享工具：`prefersReducedMotion`、图片就绪/URL/宽度、缓动、URL 状态、i18n 格式串、滚动锚定 |
| `analysis-meta.js` | 分析常量（管线生成，勿手改） |
| `map-names.js` | 省名映射（地图工具生成，勿手改；仅含 PROVINCE_NAMES） |

---

## 配置项

```toml
[params]
    description = "站点描述"
    heroTitle = "首页标题"
    heroSubtitle = "首页副标题"
    logo = ""                              # 站点 Logo（空 = 文字站名）
    copyrightText = ""                     # 自定义页脚版权（支持 HTML）
    imageCDN = "https://cdn.example.com"   # 图床前缀
    enableServiceWorker = true
    carouselCount = 6                      # 首页轮播精选图数量（1–12）
    carouselInterval = 5000                # 轮播自动播放间隔（毫秒；0 禁用，其余最小 1200）
    lightboxAutoplay = 5000                # 灯箱自动播放间隔（毫秒；0 禁用并隐藏按钮；默认关闭）
    yearMergeBefore = 2024                 # 早于此年的年份合并为一档（如 2024 → 「2024 前」，即 2023 及更早；0 = 不合并）
    jsonldPhotoLimit = 24                  # 列表页 JSON-LD 最多输出的照片条数（0 = 不限；EXIF 明细不进 JSON-LD）
    feedCount = 20                         # RSS 照片、日誌各自最近更新条数（同批照片合并算一条）
    enableFooterRss = true                 # 页脚版权行末尾「·RSS」订阅入口（false 隐藏）
    categoryCover = "latest-landscape"     # 分类卡片封面：custom / latest-landscape

    # 瀑布流加载策略（首屏只揭示可见窗口，之后正常下拉逐行补载）
    [params.grid]
        rowLoadRatio = 0.25        # 下一行至少 1/4 进入视口后才逐行加载
        lcpPreload = 4             # 首行前 N 张卡片在 HTML 中直接写 src（0 关闭）

    # 歸檔页筛选维度开关（模板缺省仅 year；站点当前开启 scope/year）
    [params.galleryFilters]
        scope = true
        year = true
        location = false
        category = false

    # 灯箱信息区块开关（缺省全开；关闭的区块不渲染、也不请求对应分析数据）
    [params.lightbox]
        meta = true            # 地點/日期简行
        exif = true            # EXIF 分行（焦距/光圈/快門/感光度）
        palette = true         # 色卡
        tonal = true           # 影調
        saturation = true      # 飽和度
        hue = true             # 色相

    # 图片尺寸（OSS 按需生成，保留 ?v= 内容哈希）
    [params.imageSizes]
        gallery = 800                         # 瀑布流缩略图
        category = 1000                       # 分类卡片封面
        lightbox = 1920                       # 灯箱大图
        carousel = 1920                       # 轮播回退宽度（无 srcset 环境）
        carouselWidths = [640, 960, 1280, 1920] # 轮播 srcset 候选
        carouselQuality = 85                  # 轮播画质（与社交预览 ogQuality 解耦）
        strip = 240                           # 灯箱底部缩略图条小图宽度（lazy 加载）
        lightboxNarrow = 1280                 # 窄屏（≤1000px）灯箱主图宽度
        journal = 1344                        # 日誌正文圖片（42em 欄寬的 2×）
        ogWidth = 1200                        # Open Graph 宽度
        ogHeight = 630                        # Open Graph 高度
        quality = 80                          # 默认质量
        lightboxQuality = 90                  # 灯箱质量
        ogQuality = 85                        # 社交媒体封面质量
        placeholder = 64                      # LQIP 宽度（px，按原比例）
        placeholderQuality = 30
        placeholderBlur = 3                   # 模糊半径/标准差

    # Waline 評論（懸浮評論面板；見「評論（Waline）」節）
    [params.waline]
        enable = true
        serverURL = "https://waline.guanqr.com/"
        lang = "zh-TW"
        emoji = ["https://unpkg.com/@waline/emojis@1.4.0/weibo", "https://unpkg.com/@waline/emojis@1.4.0/bilibili"]
        commentSorting = "latest"
        meta = ["nick", "mail", "link"]
        requiredMeta = ["nick", "mail"]
        login = "enabled"
        pageSize = 10
        imageUploader = false
        highlighter = true
        search = false
        copyright = true

[params.author]
    name = "作者名"
    avatar = "/icons/favicon.svg"
    bio = "个人简介"

[params.typography]
    fontLinks = [...]       # 字体外链
    headingFont = "..."
    bodyFont = "..."
    footerFont = "..."
    metaFont = "..."
    # 基础字号：唯一开放配置的字号项；注入 --base-font-size，由 _base.scss 的 html font-size 消费
    # 其余档位按 --ratio-modular: 1.2 的几何阶梯定义在 _tokens-type.scss 的 --size-*（base=1em 锚；
    # H1 1.2^5 / H2 1.2^4 / 二级区块 1.2^3 / H3 1.2^2 / lead 1.2 / small 1.2^-1 /
    # meta 1.2^-2，footer 与 small 同值），随基础字号等比缩放，不开放配置
    baseFontSize = "16px"
```

