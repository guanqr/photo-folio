# 啼鳥怨年華 — 摄影作品站

基于 [Hugo](https://gohugo.io/) 的个人摄影作品展示网站，使用自定义主题 **PhotoFolio**。

🔗 **线上地址：[photo.guanqr.com](https://photo.guanqr.com/)**

📚 **维护者文档**：[docs/](docs/README.md)（架构 / 布局 / 灯箱 / 样式 / 管线 / 质量）。

## ✨ 特性

### 作品浏览

- **等高兩端對齊瀑布流 + 渐进加载** — 每行内照片图片等高、宽度按各自宽高比分配并铺满容器（零拉伸、零粗暴裁切）；基准行高按每行 N 张 3:2 横构图（≤500 每张独占一行、501–768 基准 2 张、≥769 基准 3 张），贪心拼行并在边界比较「停在此处 / 纳入下一张」取更接近基准者（行高围绕基准波动，混入竖构图时可含 4–5 張），末行不强行铺满（详见 [docs/layout.md](docs/layout.md)）；整组照片的行计划一次算完、页面高度撑满，滚动条一开始就能直达底部；首屏只揭示可见窗口内的行（不额外预载），刷新恢复滚动位置时只揭示当前视口行；之后正常下拉逐行补载，一次补多行也由串行队列逐行建立（图片请求与入场都不同时）；拖到未渲染区域时只补视口内的行；已渲染行保留，滚回不闪
- **照片卡片图注** — 图片下方常显单行标题图注（不显示地点与日期，完整信息见灯箱）；悬停仅标题转强调色、图片极轻放大 `scale(1.02)`；完整 EXIF 在灯箱中展示
- **全部作品筛选** — 作品范围（全部/精選/橫構圖/豎構圖）/拍摄年份/拍摄地点/作品类型四组左对齐文字索引筛选（可组合、URL 参数同步 `?s=/?y=/?l=/?c=`、视口窗口渲染、计数滚动动画），各维度开关由 `hugo.toml` 的 `[params.galleryFilters]` 控制
- **系列作品** — 多张照片可归入同一主题系列；首页「系列」区块与「系列」页以目录卡片展示（封面/名称/张数），详情页单列展示全部照片；灯箱标题下方有分类/系列胶囊入口
- **觀鳥記錄** — 觀鳥系列頁內的子頁（`/series/birdwatching/stats/`，不進導航欄）：按「同一天、同一地點、同一鳥種只記一次」的規則聚合照片數據與觀鳥圖鑑（僅計入主體清晰、鳥種可辨識的照片），呈現總覽（含統計原則問號浮窗）、鳥種名錄（含每種觀測記錄）、年度與月份時序、觀鳥地點（详见 [docs/architecture.md](docs/architecture.md)）
- **分類目录** — `/categories/` 目录页与首页「分類」区块同款卡片（封面策略可配置：自定义封面或最新横构图作品），各分类页位于 `/categories/<key>/`
- **SPA 页面切换** — 站内导航先取新页面、旧页面保持可见，内容就绪后淡出淡入；header/footer 不重载

### 日誌

- **拍摄日誌** — `/journal/` 按年份归档的紧凑时间线（月日 + 标题，年份标题带生肖）；文章页 42em 居中单栏阅读，支持标题锚点、图片 figure/图注与上一篇/下一篇；正文图片可直接写照片数据同款 `/images/...` 路径，按照片数据缩放并带 LQIP 懒加载
- **照片 ↔ 日誌互链** — 正文图片与指向照片的链接（`[文字](/images/photos/照片.jpg)`）与照片数据文件名匹配后，灯箱信息栏末尾显示「日誌引用」折叠区，按日期倒序列出全部引用该照片的日誌（小圆点 + 标题 + 日期，可点击跳转）；未被引用时隐藏；正文照片链接悬停显示缩略图浮窗、点击经 SPA 进归档页并开该照片灯箱
- **程式碼區塊與複製按鈕** — 正文程式碼以 Chroma class 高亮並套用主題配色（亮暗同步）與行號；`code-copy.js` 為 `.journal-content pre` 注入右上角複製按鈕（滑鼠不在區塊時隱藏，hover／focus-within 顯示，觸屏常顯），複製時剔除行號並顯示「已複製」

### 灯箱与图像分析

- **Lightbox 灯箱** — 骨架与灯箱入口在首次打开（点击作品或带 `?p=` 直达恢复）时才注入/加载（页面 HTML 不内联灯箱 DOM，首载不下载灯箱 JS）；点击缩略图，灯箱从缩略图位置**放大浮现**（FLIP 缩放，与全站动画同曲线同时长；先用已缓存缩略图即时呈现、后台预载全尺寸换源——全程无转圈、仅变清晰；打开时锁定页面滚动并隐藏滚动条，覆盖满视口）；左右箭头+键盘切换、触屏水平滑动切图（跟随手指、阈值提交、与抽屉展开方向仲裁；翻页覆盖当前页面全部照片，含尚未滚动加载的行——不触发布局加载、关闭后页面保持原状）；灯箱底部缩略图条（等高按比例、当前项 accent 高亮、点击切图、随翻页自动跟随；桌面端以透明覆盖层融入灯箱主题径向背景，窄屏位于抽屉下方，w_240 小图 lazy 加载）；自动播放（默认关闭、顶栏播放/暂停、灯箱顶部时间进度条随播放填充、切图重置、主图加载完成后才开始计时、末张循环、手动操作即停；间隔由 `params.lightboxAutoplay` 配置）；桌面端右侧元信息面板（機身/鏡頭/EXIF 分行 / 线性直方图 / 影调分析 / 六色色卡 / 飽和度分布 / 色相分布，缺失信息以删除线展示；分析加载失败时显示提示卡而非静默空白），窄屏为可拖动的底部抽屉（滚动条按需显示、预留空间不挤动文字；底缘箭头仅内容触底时朝上、收起图像分析期间方向不跳变，点向下箭头会展开并同时平滑滚到内容底部）；左上角显示当前照片编号（`001 / 050`，随翻页更新）；顶栏全屏按钮（真全屏、隐藏浏览器 chrome；全屏时隐藏底部缩略图与详情，只留主图/编号/按钮/左右箭头，Esc 退出，不影响自动播放）；每张照片独立 URL `?p=照片名`（地址栏实时更新、**返回键关闭灯箱**——灯箱只占一个历史条目；带参直达自动恢复，与筛选 URL 参数互不干扰）
- **图像分析** — 直方图/影调/色卡/飽和度/色相（摄影界标准口径；打开/切图预取当前 ±1 照片的数据，展开时渲染；按 slug + 内容版本缓存），算法口径见 [docs/lightbox.md](docs/lightbox.md)

### 足迹与統計

- **足迹世界地图** — 足迹页全宽自绘 SVG 世界地图（Natural Earth 10m 精细陆地 + 中国省级边界 + 海外国家边界；省份/国家为独立可点击区块（高精度省/国单层深色填充与描边；主岛低精度填充/描边整条隐藏、退化 sliver 不绘制，其他地区保留低精度陆地，两套线在边界处无缝衔接），桌面悬停/键盘聚焦弹层显示地名/张数/年份，触屏点按无弹层直接跳转），照片坐标形成点迹（光环 + 核心、错峰入场、纯展示），视图自动适配全部足迹；三份几何数据并行加载、Service Worker 走 SWR 回访即出缓存；地图高度随屏宽连续变化（≤768px 锁定 0.75、768→1200px 线性插值至 0.45 一屏看全）；明暗主题切换零光栅化负担
- **足迹地点页** — 全国省级地区已在 `data/locations.toml` 预登记，有照片的地区自动生成详情页（`/footprint/<slug>/`），展示该地区全部作品（含系列内页）；足迹页地图区块点击直达
- **拍攝檔案統計** — 拍攝檔案頁（`/exif/`）照片參數統計：機身排行、焦距/光圈/快門/感光度分佈、年度拍攝走勢（兩列卡片等高、窄屏單列；構建期聚合、純 CSS 條形圖；換列由 `about-stats.js` 驅動，與卡片網格共用 `grid-tier.js` 檔位觀察）

### 站点体验

- **明暗主题切换** — 头部主题切换按钮（太阳/月亮图标过渡动画），localStorage 持久化、首帧前内联脚本恢复存储主题避免闪烁；默认为展览画册纸面主题（暖米白纸底、墨色文字、朱砂强调色，全部经 HSL 分量变量引用、对比度全过 WCAG AA），可选暖墨夜读主题；`color-scheme` 随主题联动；灯箱固定暗色主题（不随站点明暗切换，背景/文字/边框/图表取暗色语义变量与专用细线色）；足迹地图颜色瞬时切换（无过渡）
- **展覽畫冊視覺風格** — 静态艺术展览画册／现代杂志方向：全面扁平（圆角归零、无阴影/浮起/发光/毛玻璃），暖米白纸面 + 髮絲分隔线、衬线标题（I.MingCP/Amstelvar）配文楷图注与等宽日期编号；页头纸面实底刊头、页脚沿用居中版权行；首页双栏画册封面（左侧标题与可点击统计、右侧轮播含图下标题/地点/日期图注）、分类/系列上图下文卡片（图下无分隔线、杂志式大留白、标题粗体与等宽序号张数）、筛选栏左对齐文字索引、首页系列下方「日誌」双栏（左概览/右最新五篇）、日志居中页头与朱砂首字下沉；悬停仅颜色过渡与图片极轻微放大
- **友鏈** — `/friends/` 導航入口；沿用文章頁 42em 欄寬與頁頭（標題用全站 `.page-title`、描述用 `.page-description`），寬屏雙欄／≤768px 單欄友鏈卡片（方形頭像、襯線站名、文楷描述、底部虛線），資料由 `data/friends.toml` 維護，頭像存 OSS `images/friends/`（由 `tools/friends/upload-avatars.py` 轉 PNG 上傳，toml 寫相對路徑與內容哈希，前端輸出 AVIF/WebP srcset 並以 `?v=` 失效快取），下方附申請方式與溫馨提示；正文小標題帶全站錨點，頁面開啟懸浮評論
- **响应式动画过渡** — 瀑布流跨档位换行、列数切换、分类/系列卡片网格、足迹地图旋转、移动端导航均带 FLIP/淡入动画（换行/布局跳变平滑过渡）
- **页面级 JS 按需加载** — 核心 bundle 只保留全站模块；瀑布流与筛选、地图、轮播、拍摄档案统计按当前页面加载，灯箱入口首次打开才加载；入口带内容指纹、跨页复用缓存，SPA 换页时先按住新网格卡片避免无 src 卡片铺开
- **懸浮評論（Waline）** — 具體分類、具體系列、日誌文章、關於本站、友鏈、具體地區（足跡詳情）、全部照片、拍攝檔案頁右下角有與返回頂部同款的懸浮按鈕，點擊打開右側評論抽屜（Esc / 遮罩 / 關閉按鈕收起，層級低於燈箱）；Waline CSS / JS / 評論數據只在首次點擊按鈕時加載，不點不請求；配置見 `params.waline`
- **PWA 支持** — Service Worker 离线缓存（版本化壳缓存随发布自动清理；哈希产物/分析结果 JSON/地图几何 JSON 走缓存即用后台更新；离线打开未访问过的链接回退到首页壳；导航缓存键去查询串——`?y=`/`?p=` 等客户端状态参数 URL 与页面本体同缓存、离线可直接打开）
- **SEO 支持** — 站点地图 `/sitemap.xml`（Hugo 内置，仅页面 URL、不含图片地址——OSS 额度保护）与 `robots.txt`；OG/Twitter 图片在页面无 cover 时回退展示顺序最前的精选；SPA 换页同步 canonical/OG/Twitter/description；订阅源只保留首页合并 feed（`/index.xml` RSS + `/atom.xml` Atom），不再生成空 section feed；全站与照片页结构化数据 JSON-LD（`WebSite`/`Person`/`ImageGallery`/`Photograph`，日誌文章另输出 `BlogPosting`；含拍摄日期/地点/关键词与作者；列表页最多输出 `params.jsonldPhotoLimit` 条（默认 24，0 不限），EXIF 明细不进 JSON-LD，`numberOfItems` 保持真实总数；**不含任何图片 URL**——搜索引擎只获得元信息文本、不收录照片地址）
- **中文排版优化** — 使用自建字体库的 I.MingCP（标题/正文）与 LXGW WenKai TC（元信息/页脚），Glyph Correction 本地注入；不引入 Google Fonts 或思源宋体外链

### 订阅与图片基建

- **照片与日誌订阅源** — RSS 2.0（`/index.xml`）与 Atom 1.0（`/atom.xml`），两者共用同一份合并数据（`utils/feed-data.html`）：同一批新增的照片按 `published` 合并为一个更新条目（标题「新增 N 張照片」、链接指向全部照片页、描述逐张列出标题 / 拍摄参数 / 灯箱深链，各占一行），单张与旧数据按单张条目输出；照片与日誌各取最近 `feedCount` 条更新（默认 20）按发布时间倒序合并；日誌条目附日期、纯文本摘要与「閱讀全文」原文链接；照片条目带分类与系列 `<category>`，频道带 generator/managingEditor 等元信息（作者 email/版权文案配置后才输出）
- **图片 CDN** — 阿里云 OSS 实时处理管线：AVIF/WebP 多尺寸多质量按需生成（缩略图 w_800 / 灯箱 w_1920 / 窄屏灯箱 w_1280 / 缩略图条 w_240 / 封面 w_1000 等，边缘缓存），不支持 AVIF 的环境自动回退 WebP；OG/社交抓取图保持 WebP

## 🎨 设计系统

全站视觉由 `themes/photofolio/assets/scss/base/_tokens-*.scss` 的 `:root` 单源派生，组件只引用 token；完整口径见 [docs/styling.md](docs/styling.md)。

- 字体：标题/正文 Amstelvar + I.MingCP，元信息 LXGW WenKai TC，代码与数字/技术值 JetBrains Mono（中文回落 LXGW WenKai TC）；均来自自建字体库。

### 模块化比例 1.2

- 字号、图标、间距与控件共用 `--ratio-modular: 1.2`：字号以 base 1em 为锚，xs / sm 向下，lg / xl / 2xl / 3xl / 4xl 向上；间距从 `--space-base: 1em` 向上逐级展开；图标五档、控件 2.5em / 3em；字重 `--weight-regular` 400 / `--weight-semibold` 600，头像 `--avatar-sm` 4em（友鏈）/ `--avatar-lg` 6em（關於）。
- 轮播大屏标题、空状态图标、404 大字等展示级 3em / 6em 是仅有的字号例外。
- 导航高度收敛为 `--header-height`，页面上边距与日誌锚点滚动预留共用同一值。

### 黄金分割 φ

- 正文行高 φ = 1.618；日誌阅读栏 42em，左右留白各 42 / φ² ≈ 16.04em，**栏宽 : 单侧留白 = φ² : 1 ≈ 2.618 : 1**；全站容器 = 42 + 2 × 16.04 ≈ 74.09em，导航、页脚与其他页面容器都与日誌外缘对齐。
- 页面头上、下留白为 φ : 1（顶部 φ × `--space-4xl` ≈ 64.4px，底部 `--space-4xl` ≈ 39.8px）；正文底部留白 φ × `--space-4xl`，页脚再追加 `margin-top: --space-4xl`，页尾合计约 104.2px 并保持 φ : 1。
- 封面主副标题拉開強對比（主標題展示級大字、副標題正文小字）；灯箱 EXIF 行距、区块间距等按 φ 关系取整。
- 行高收敛为 `--leading-none / tight / heading / body / relaxed / reading` 六档：正文 `body = φ`，日誌正文 `reading = 2`。

### 透明度与颜色

- 透明度使用 1/φ 阶梯：`--alpha-1` 0.618 / `--alpha-2` 0.382 / `--alpha-3` 0.236 / `--alpha-4` 0.146 / `--alpha-5` 0.090 / `--alpha-6` 0.056；强调色、纯 UI 遮罩、卡片悬停、阴影与边框均引用该阶梯。
- 默认展覽畫冊紙面：暖米白紙面底色 42°、墨色文字 45°、朱砂強調色 7°（暖調鄰近）；暗色暖墨夜讀：深暖灰底 40°、米白墨字 42°、陶朱強調色 9°；直方圖明度曲線用主題化 `--color-lum-curve`（紙面 36° / 暗色 40°）。
- 主题与 UI 颜色一律经 HSL 分量变量派生，组件内不写 `#hex` / `rgb()` 字面量；数据可视化的 R/G/B 通道身份色是例外。弱化文字亮度：紙面 `--color-text-muted` 39.5%、暗色 53%，对背景/卡片/次层对比度均达 WCAG AA。

### 圆角与阴影

- 畫冊扁平方向：全站無圓角，圓形控件直接用 `50%`；不再保留 radius / shadow token，全站不使用投影、浮起或發光邊框（僅原生按鈕、焦點輪廓與 Waline 外部樣式保留必要的 `border-radius: 0` 覆寫）。

### 过渡与动效

| Token | 值 | 用途 |
|---|---|---|
| `--transition-standard` | 0.3s standard | 标准交互、颜色/边框/背景 |
| `--transition-micro` | 0.2s ease | 微交互、按压、短淡入 |
| `--transition-layout` | 0.35s standard | 尺寸、展开、滑块几何（与 FLIP 350ms 对齐） |
| `--transition-lift` | 0.5s spring | 卡片/按钮悬停抬升 |
| `--transition-reveal` | 0.6s ease | 图片、占位图、面板入场 |
| `--transition-reveal-quick` | 0.4s ease | 行与小元素入场 |
| `--duration-800` | 0.8s | 封面圖片懸停緩慢縮放 |
| `--transition-chart` | 0.4s chart | 直方图/色相图连续形变 |

- 时长源独立为 `--duration-200/300/350/400/500/600/800`，上表 transition 只做时长与缓动的组合。
- `transition` 明确列出属性、不写 `all`；`animation` 与 `transition` 互斥；入场只动 `opacity`；全站支持 `prefers-reduced-motion` 降级。
- 灯箱跨断点只柔化图片区，信息栏不播放入场动画；画册方向取消图片外溢辉光，图片区裁切与主图一致。

### 断点与渲染

- 断点 500 / 768 / 1000px，升档带 20px 滞回（521 / 789 / 1021px）；JS 只读 CSS 的 `--layout-tier` / `--layout-tier-exit`，不自行维护像素阈值。
- CI 由 `tools/style-lint/check_breakpoints.py` 校验 JS 常量、SCSS 媒体查询与档位滞回的一致性；`check_tokens.py` 校验所有 CSS 变量引用都有定义。
- `.photo-card` / `.masonry-row` / 日誌 `figure` 使用 `contain: layout style` 隔离局部布局与样式计算；不使用会裁剪内容的 `contain: paint` / `content-visibility`。

## 📐 瀑布流排布算法

等高兩端對齊行高、基準張數與整頁漸進加載的完整口徑見 [docs/layout.md](docs/layout.md)。

## 🔬 灯箱分析算法

直方图、影调、饱和度与色相的统计口径和判定阈值见 [docs/lightbox.md](docs/lightbox.md)。

## 🚀 快速开始

### 环境要求

- **Hugo** ≥ 0.139（标准版；CI 固定 0.169；`silenceDeprecations` 自 0.139 起支持）
- **Dart Sass** 1.107.0 独立版（不要用 npm 版：纯 JS 构建缺少 Hugo dartsass 需要的 embedded 协议）
- **Git**

### 本地开发

```bash
# 克隆仓库（含子模块）
git clone --recurse-submodules https://github.com/guanqr/photo-folio.git
cd photo-folio

# 安装 Dart Sass 独立版（不要用 npm 版）：下载官方 standalone 包，
# 把含 sass / sass.bat 的目录加入 PATH，然后确认：
sass --version

# 启动开发服务器
hugo server -D

# 浏览器访问 http://localhost:1313
```

### 构建

```bash
# 样式与断点自检（CI 构建前也会运行）
python tools/style-lint/check_style.py
python tools/style-lint/check_breakpoints.py
python tools/style-lint/check_tokens.py

hugo --gc --minify --cleanDestinationDir --panicOnWarning
```

构建产物在 `public/` 目录。

## 📁 项目结构

```
photo-folio/
├── assets/              # Hugo 资源（jsconfig.json）
├── content/
│   ├── archives/        # 全部照片（全部作品）
│   ├── series/          # 系列（主题系列作品）
│   ├── categories/      # 分類目录（各分类位于其下）
│   │   ├── scenery/     # 風光分类（城市/乡村/山河合并）
│   │   ├── humanist/    # 人文分类
│   │   ├── floral/      # 花木分类
│   │   ├── stilllife/   # 靜物分类
│   │   └── animal/      # 动物分类
│   ├── footprint/       # 足迹（按地区归档）
│   ├── journal/         # 日誌（按年份归档的列表与文章）
│   ├── friends/         # 友鏈頁（申請方式、溫馨提示）
│   ├── exif/            # 拍攝檔案统计页
│   └── lightbox-shell.md # 灯箱骨架页（首开 fetch；noindex、不进 sitemap）
├── data/
│   ├── photos/          # ★ 照片数据分片（按拍摄年份：pre-2024.toml、2024.toml…）
│   ├── locations.toml   # 足迹地图地点注册（按 location 名键控）
│   ├── birds.toml       # 觀鳥圖鑑物種資料（與照片 species 對應）
│   └── friends.toml     # 友鏈資料（站名/連結/OSS 頭像相對路徑與內容哈希/描述）
├── tools/               # 站点工具（按功能分目录；photo-pipeline 依赖 Pillow/oss2）
│   ├── photo-pipeline/  # 照片水印/缩放/压缩处理管线（直写 data/photos/ 分片）
│   ├── map-data/        # 足迹地图几何生成管线（generate-maps.py，陆地 10m + 省界）
│   ├── geocode/         # 照片地址地理编码（geocode-photos.py + config.json）
│   ├── backfill/        # 照片宽高回填（backfill-dimensions.py）
│   ├── friends/         # 友鏈頭像轉 PNG 上傳 OSS 並回寫 friends.toml；check-friends.py 檢測訪問異常（本機 avatars/ 已 gitignore）
│   ├── solar-terms/     # 二十四节气日期表生成（generate.py 生成 data/solar_terms.toml）
│   └── style-lint/      # 样式 / 断点 / token 自检（check_style.py、check_breakpoints.py、check_tokens.py，CI 构建前运行）
├── static/              # 静态文件（CNAME、robots.txt、analysis/ 图像分析 JSON 等）
├── themes/
│   └── photofolio/      # 自定义主题
│       ├── archetypes/  # 内容模板（站点根目录不设 archetypes，避免遮蔽主题模板）
│       ├── assets/      # SCSS / JS 源文件（含 entries/ 页面级入口、PWA manifest 模板）
│       ├── layouts/     # 页面模板（含 lightbox-shell.html 骨架页）
│       ├── i18n/        # 国际化
│       └── static/      # 主题静态资源（maps/ 陆地几何数据）
├── hugo.toml            # Hugo 配置
└── .github/workflows/   # CI/CD 自动部署
```

## 📸 添加照片

所有照片数据集中在 `data/photos/` 分片目录，按拍摄年份拆分（2024 年以前合并为 `pre-2024.toml`），每张照片一条记录。完整字段、构建期校验与排序口径见 [docs/architecture.md](docs/architecture.md)。

> 💡 推荐使用 [images](https://github.com/guanqr/images) 工具自动读取照片 EXIF 信息，批量生成照片数据条目，省去手工填写的麻烦。

```toml
[[photo]]
src = "/images/photos/示例照片.jpg"
alt = "作品標題"
category = "scenery"      # scenery / humanist / floral / animal / stilllife
focus = "24"              # 焦距 (mm)
iso = "100"
aperture = "5.6"
shutter = "1/250"
time = "2025-10-05 15:33:52"  # 拍摄时刻（EXIF 原值；同日作品按秒级时刻区分）
place = "雲南麗江"
location = "雲南"
width = "1920"            # 宽高由预处理管线 tools/photo-pipeline/ 生成（取处理后输出图尺寸，横/竖构图据此推导）
height = "1280"
hash = "a1b2c3d4"         # 输出图内容哈希（管线自动生成；图片 URL 以 ?v= 拼接，换图即刷新缓存）
source_hash = "…"         # 输入图内容 MD5（换图检测，站点不消费；管线自动生成）
published = "2026-11-12T10:00:00+08:00"  # 发布时间（RSS 排序；管线新建条目时写入一次）
camera = "NIKON Z 5"      # 机身（灯箱「機身」行展示，缺失时以删除线占位）
address = "浙江省杭州市西湖区曲院风荷"  # 详细地址（选填；原图无 GPS 时供 geocode-photos.py 转经纬度）
lat = "30.2534"           # 纬度（选填；原图自带 GPS 时管线自动填，否则由 address 地理编码生成，用于足迹地图点迹）
lng = "120.1320"          # 经度（同上）
lens = "NIKKOR Z 24-200mm f/4-6.3 VR"  # 镜头（灯箱「鏡頭」行展示，缺失时以删除线占位）
series = ""               # 系列名称（可选，同一系列的多张照片填写相同名称）
species = ""              # 鸟种 id（可选，对应 data/birds.toml；灯箱显示觀鳥圖鑑）
is_cover = false          # 是否为系列封面（同一系列中仅一张设为 true）
featured = true           # 精選标记（可选，true 的横构图照片进入首页轮播，并可在全部照片页按「作品範圍 → 精選」筛选）
```

> 排序与调序：站点按年份分片降序拼接（2026 → 2025 → 2024 → pre-2024），每个分片文件内部从上到下就是瀑布流顺序（新→旧）。想调整同一天照片的先后，直接在对应分片里上下移动条目即可；跨日顺序由拍摄时间保证。管线重跑与回填脚本会保留既有顺序，新照片按拍摄时间插入对应年份分片。

### 足迹地图与地点页

足迹页顶部的地图使用照片自身的 `lat`/`lng` 绘制点迹，并按省/国区块聚合、点击跳转地点详情页；`data/locations.toml` 负责地点页注册（名称与 slug），坐标字段保留备用、当前不参与地图：

```toml
[[location]]
name = "雲南"      # 必须与照片数据的 location 字段逐字一致
slug = "yunnan"    # 地点页 URL：/footprint/yunnan/（必填且唯一；缺省构建报错）
lat = 26.86       # 保留备用
lng = 100.23
```

- 全国省级地区已在 `locations.toml` 预登记（含港澳台），新增国内照片无需再改注册表；只有**海外新国家/地区**需要加一条 `[[location]]`，并在 `tools/map-data/map_names.py` 的 `COUNTRY_NAMES` 登记后运行完整 `python tools/map-data/generate-maps.py` 重新生成海外国家边界（`--names-only` 只刷新渲染端省名映射，不重算边界数据）；照片的 `location` 未登记时构建会报错（避免地图/地点链接 404）
- 地图陆地与省界几何为一次性生成的数据（`themes/photofolio/static/maps/land-10m.json` 世界陆地、`provinces.json` 中国省级边界线按省索引，含港澳台），如无特殊需要不必重新生成（管线：`python tools/map-data/generate-maps.py`）
- **照片坐标字段**：原图自带 EXIF GPS 时预处理管线直接写入 `lat`/`lng`（无 GPS 留空），无需另填；没有 GPS 的照片填 `address`（详细地址）后运行 `python tools/geocode/geocode-photos.py` 补坐标（需先申请高德开放平台「Web 服务」key，写在 `tools/geocode/config.json`（`{"amap_key": "..."}`，复制 config.example.json 填写，已 gitignore 不入库）或环境变量 `AMAP_KEY`；脚本只处理仍缺坐标的条目，按 350ms 间隔串行请求、可重复运行；高德无结果/网络异常时经 OSM Nominatim 兜底（海外地址），key 无效/配额耗尽等错误直接中止、不会把境内地址误交给境外服务）；**lat/lng 用于足迹地图点迹**（详情页不再展示小地图）

### 系列作品

多张照片可归入同一个系列（如「割藺草」系列）。封面（`is_cover = true`）用于首页「系列」区块与「系列」页的目录卡片，点击卡片进入系列详情页浏览全部照片。

```toml
# 封面图
[[photo]]
series = "割藺草"
is_cover = true
# ... 其他字段

# 同系列其他照片
[[photo]]
series = "割藺草"
is_cover = false
# ... 其他字段
```

同时在 `content/series/` 目录下创建与系列同名的 Markdown 文件（front matter 统一 TOML 格式）。系列照片直接由照片数据的 `series` 字段自动带出，按展示顺序（分片内条目顺序，手动调序优先）排列，无需再维护文件名列表：

```markdown
+++
title = "割藺草"
+++
```

### 观鸟图鉴（`data/birds.toml`）

观鸟照片在照片数据中填 `species = "<id>"`（对应 `data/birds.toml` 的 `[[bird]]` id），灯箱详情栏底部会显示可折叠的「觀鳥圖鑑」：目→科→屬→種（中文 + 拉丁学名）、分布區域、棲息地、習性與資料來源，物种名右侧显示保育等级标签；默认收起、开合状态跨切图保持、关闭灯箱复位。不显示插图、观察记录与保护级别。

```toml
# 观鸟系列名：属于该系列的照片即使缺少 species 也显示图鉴开关
bird_series = "觀鳥"

[[bird]]
id = "fairy-pitta"
name = "仙八色鶇"              # 种名：「種」行使用，也是标题缺省值
display_name = "俗名（种名）"   # 可选：仅覆盖图鉴标题
latin = "Pitta nympha"
order = "雀形目"
order_latin = "Passeriformes"
family = "八色鶇科"
family_latin = "Pittidae"
genus = "八色鶇屬"
genus_latin = "Pitta"
distribution = "分布区域说明"
habitat = "栖息环境说明"
habits = "习性说明"
conservation_level = "vu"        # 保育等级：lc / nt / vu / en / cr / domestic；文案与底色由该值决定

[[bird.source]]
label = "资料来源名称"
url = "https://example.com/source"
```

- `id` 唯一；照片数据的 `species` 必须能在 birds.toml 找到；构建期校验字段完整性与引用，缺项会报错
- 图鉴标题优先使用可选 `display_name`，缺省回落 `name`；分类「種」始终使用 `name`
- 属于 `bird_series` 的照片即使没有 `species` 也会显示图鉴开关；展开显示「缺少鳥種圖鑑資料」空状态（与图像分析失败卡同款），补上 `species` 后显示图鉴
- 物种名标题右侧显示保育等级标签：只维护 `conservation_level`（`lc` / `nt` / `vu` / `en` / `cr` / `domestic`），标签文案按等级从 i18n 取、底色按等级切换；构建期校验等级取值
- `[[bird.source]]` 至少一条，灯箱内显示为外链；数据文本建议使用繁体中文

### 精選（featured）

在任意照片记录中添加 `featured = true`，该照片便会进入首页轮播（按展示顺序取前 N 张，数量由 `carouselCount` 配置），并可在歸檔页通过「作品範圍 → 精選」筛选查看。

## 📝 撰寫日誌

每篇日誌是 `content/journal/<slug>.md`，front matter 统一 TOML 格式，保留 `title` 与 `date`，可选 `dropCap = false` 关闭首字下沉（默认开启）：

```markdown
+++
title = "烏蘭布統的秋"
date = "2026-10-18T10:09:47+08:00"
dropCap = false   # 可选：关闭首字下沉，缺省开启
+++
```

- 列表页 `/journal/` 按 `date` 分年归档；文章页底部自动生成上一篇/下一篇
- 正文图片可直接写与照片数据同名的 `/images/photos/<文件名>.jpg`：构建期按照片数据补全宽高、经 `imageSizes.journal` 缩放并生成 LQIP 占位，Markdown 图片 title 作为图注；外部 URL 原样输出
- 正文普通链接指向站内照片（`[文字](/images/photos/<文件名>.jpg)` 或同一 `imageCDN` URL）会自动改写为 `/archives/?p=<slug>` 灯箱深链，悬停显示缩略图浮窗
- 正文图片与照片数据的 `src` 文件名匹配后，该照片的灯箱标题行会显示日誌入口（约定一张照片只在一篇日誌中引用一次）
- 不支持标签/目录/侧栏；文章不设 `series` / `tags` / `photos` front matter

## 🎨 配置

主要配置在 `hugo.toml`，完整说明见 [docs/architecture.md](docs/architecture.md)（配置项）：

| 配置项 | 说明 |
|---|---|
| `params.imageCDN` | 图片 CDN 前缀（如阿里云 OSS），留空则使用本地图片 |
| `params.imageSizes.strip` | 灯箱底部缩略图条小图宽度（默认 240，OSS 按需生成，lazy 加载） |
| `params.imageSizes.friendAvatar` | 友鏈頭像 srcset 候選寬度（預設 `[64, 128, 192]`，對應 4em 顯示的 1×/2×/3×） |
| `params.imageSizes.lightboxNarrow` | 窄屏（≤1000px）灯箱主图宽度（默认 1280，OSS 按需生成） |
| `params.imageSizes.carouselWidths` | 首页轮播 srcset 候选宽度（默认 640/960/1280/1920；`carousel` 为无 srcset 环境回退宽度） |
| `params.lightboxAutoplay` | 灯箱自动播放间隔（毫秒，默认 5000；0 禁用并隐藏播放按钮；打开灯箱默认不自动播放） |
| `params.carouselCount` | 首页轮播精选图数量（1–12 张） |
| `params.categoryCover` | 首页/分类目录卡片封面策略：`custom`（仅自定义封面）/ `latest-landscape`（默认，取最新横构图作品） |
| `params.feedCount` | 订阅源（`/index.xml` RSS 与 `/atom.xml` Atom 共用）照片、日誌各自保留的最近更新条数（默认 20；同批新增照片合并为一条，合并后按发布时间倒序，最多 2 × feedCount） |
| `params.lightbox` | 灯箱信息区块开关：`meta` / `exif` / `palette` / `tonal`（影調，含合并直方图）/ `saturation`（飽和度分布）/ `hue`（色相分布）（缺省全开） |
| `params.enableServiceWorker` | 启用 PWA Service Worker |
| `params.typography` | 字体设置（fontLinks、字体名称、本地字体注入、基础字号 `baseFontSize`；其余字号档位按固定倍率写在 `_base.scss`，不开放配置） |
| `params.galleryFilters` | 歸檔页筛选维度开关：`scope` / `year` / `location` / `category`（true 开启、false 关闭；模板缺省仅 year，站点当前开启 scope/year） |
| `params.waline` | 懸浮評論（Waline）配置：`enable`、`serverURL`、`lang`、`emoji`、`commentSorting`、`meta`、`requiredMeta`、`login`、`pageSize`、`imageUploader`、`highlighter`、`search`、`copyright` |
| `params.grid` | 瀑布流加载策略：`rowLoadRatio`（下一行至少多少比例进入视口后补载，默认 0.75，站点当前 0.25）；`lcpPreload`（首行前 N 张卡片在 HTML 直接写 src，默认 4，0 关闭）；首屏只揭示可见窗口内的行，不额外预载 |
| `params.yearMergeBefore` | 年份合并分界：早于该年份的年份合并为一档，标签显示分界年本身（如 2024 → 「2024 前」，即 2023 及更早；0/缺省不合并），同时作用于歸檔页年份筛选与拍攝檔案頁年度走势 |
| `params.jsonldPhotoLimit` | 列表页 JSON-LD 最多输出的照片条数（默认 24，0 = 不限；EXIF 明细不进 JSON-LD，`numberOfItems` 始终为真实总数） |
| `taxonomies` | 已清空（站点不使用 Hugo 内置分类法；`content/categories/` 为普通 Section 层级） |

## 🚢 部署

Push 到 `main` 分支后，GitHub Actions 自动：

1. 拉取源码 + 子模块
2. 使用 Hugo 标准版 + Dart Sass 构建
3. 推送到 `guanqr/photo-folio` 仓库的 `gh-pages` 分支

CDN 图片通过阿里云 OSS（`guanqr.oss-cn-hangzhou.aliyuncs.com`）提供。

## 📄 License

主题 PhotoFolio 使用 MIT 协议。照片版权归作者所有。
