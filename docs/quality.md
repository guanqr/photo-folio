# 无障碍、SEO 与关键行为

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 无障碍

- skip-to-content 跳转链接（`.skip-link`），`:focus-visible` 全局焦点样式
- 内容页面每页恰好一个 `h1`：首页主标题用 `h1`，详情/列表页标题由 `page-header` 输出 `h1`，日誌页由自身主栏页头输出 `h1`；「關於本站」由头像旁的作者名（`.about-name`）输出 `h1`；标题层级不跳级（独立页的分类/系列卡片、拍摄档案统计面板、页面级空状态输出 `h2`，首页/详情页区块内的卡片与灯箱内空状态仍为 `h3`）
- 所有 aria-label 通过 `{{ i18n }}` 引用，严禁硬编码（JS 动态构建的 aria-label 用 i18n 格式串占位符替换，如地图光点）
- 灯箱标题（`#lightbox-caption`）带 `aria-live="polite"` + `aria-atomic`：切图后标题变化由读屏播报，同时仍作为对话框的 accessible name
- 筛选胶囊、地图光点支持键盘聚焦/回车
- 懸浮評論面板（`components/comments.html` / `comments.js`）：按鈕帶 `aria-expanded` / `aria-controls`，面板為 `role="dialog"` + `aria-modal` + `inert` 離屏隱藏；打開聚焦關閉按鈕、Esc/遮罩/關閉按鈕關閉並歸還焦點到觸發按鈕，打開期間鎖定頁面滾動；層級低於燈箱（`--z-comments: 1010` < `--z-lightbox: 9999`）
- 觸控命中區：輪播圓點、觀鳥問號、正文代碼複製按鈕與標題錨點均以透明 `::before` 擴充至至少 24px（不改變視覺尺寸）；觸屏下複製按鈕與錨點預設隱藏，點擊代碼塊／標題後顯示、點擊其他位置收起

## SEO

- `head.html` 包含 meta description、canonical、Open Graph（`og:*`）、Twitter Card 与 RSS/Atom 自动发现链接；SPA 导航后 `page-transition.js` 从新页面 head 同步这些页面级标签（canonical/OG/Twitter/description/RSS/Atom alternate），站点级样式/字体/JSON-LD 不动；等宽字体样式表已在 `head.html` 全站以 `media=print onload` 异步加载（2026-12-19 画册版式全站使用），不再需要换页按需补注入
- 结构化数据：`utils/jsonld.html` 全站输出 `WebSite` + `Person`；日誌文章页追加 `BlogPosting`（headline/description/datePublished/dateModified/author/publisher/mainEntityOfPage/url/inLanguage/isPartOf，不输出照片 URL）；照片列表/分类/系列/地區页由 `utils/jsonld-photos.html` 输出 `ImageGallery` + `Photograph`
- OG/Twitter 图片：页面 `.Params.cover` 优先；无 cover 的首页/全部作品/系列/足迹/关于回退展示顺序最前的精选（无则作品首张）
- 订阅源只保留首页合并 feed（`/index.xml` RSS 与 `/atom.xml` Atom，照片 + 日誌）；section 输出设为仅 HTML，不再生成空的 `/section/index.xml` 与 `rel=alternate`；`head.html` 同时输出 RSS / Atom 的 `rel="alternate"` 自动发现链接；页脚版权行末尾以「·RSS」链接指向 RSS feed（`params.enableFooterRss` 开关，文案与分隔符走 i18n）；链接以新窗口打开（`target="_blank" rel="noopener"`，避免离开站内页面去显示 XML，且 SPA 导航拦截会放行该链接）
- 订阅源：同一批新增的照片合并为一个更新条目、日誌每篇一条，照片与日誌各自取最近 `feedCount` 条更新后按发布时间倒序合并输出（最多 2 × `feedCount` 条）；RSS 与 Atom 共用 `utils/feed-data.html` 的条目/描述/分类数据（照片条目带分类与系列 `<category>`，频道含 generator、语言 locale，作者 email／版权文案配置后输出 managingEditor/webMaster/author/copyright；Atom 条目 id 用照片深链或 `#batch-<Unix>`）。照片按 `published` 时间戳分组（同一次提交新增的照片共用同一 `published`；缺失 `published` 的旧数据按单张独立、回退拍摄时间）：单张条目用 `alt` 标题、灯箱深链 `/archives/?p=<slug>`、`gui` 用 `src`；多张批次标题为 i18n「新增 N 張照片」、链接指向 `/archives/`、`guid` 为 `batch-<published Unix 秒>`。批次描述逐张列出照片：标题独占一行、地点·日期一行、拍摄参数一行、「來源：灯箱深链」独占一行，照片之间空一行；单张描述同样按地点·日期 / 拍摄参数 / 來源各占一行。日誌取 `date`，条目给出日期、纯文本摘要（front matter `description` 优先，否则正文剔除 figure 后去标签、收拢空白并截断 120 字）并另起一行附「閱讀全文：」+ 原文链接；正文不输出（图片走 `data-src` 懒加载，阅读器不显示；Atom 同样只输出摘要）。`<description>` 按转义 HTML 输出（文本先 `htmlEscape`、换行替换为转义 `<br />`）——多数阅读器按 HTML 渲染描述，纯文本换行会被折成空格（2026-12-07；同批合并 2026-12-18）
- sitemap 由 Hugo 自动生成

---

## 链接规范

- 所有站内链接使用相对路径：`RelPermalink`、`/`
- 本站不使用 `aliases` / 重定向：旧页面拆除或改址后旧地址直接 404，不保留跳转
- 外部链接（博客等）使用绝对 URL
- 筛选 URL 参数：`?s=` 範圍、`?y=` 年份、`?l=` 地点英文 slug、`?c=` 类型

---

## 关键行为

1. **照片排序**：`data/photos/` 分片内顺序即展示顺序（新→旧），分片按年份降序拼接、`pre-YYYY` 最后；同日手动调序优先；排序管线唯一实现 `partials/photo-sorted.html`
2. **组照展示**：画廊/分类页展示全部作品（含组照封面与内页），不按 `is_cover` 过滤；系列入口由系列页与导航承担
3. **照片计数**：页头总数与地图弹层计数使用 `realCount`（含组照内页）
4. **初始渲染**：照片全部在 DOM 中，未渲染者带 `is-hidden`（display:none）；`baseof` 内联脚本解析阶段先加、initMasonry 按可见窗口揭示时移除（bundle 失败有 4s 兜底看门狗，拆行容器后放出全部卡片）；SPA 换页由 `main.js` 在入口加载前为新网格重新加 `is-hidden`，4s 未就绪走同口径兜底释放
5. **隐藏照片**：仍在 DOM 中（供筛选复用与后来补载），留在网格隐藏池（无 src）
6. **resize**：同档位行成员冻结按比例缩放；跨档位重新规划整组行并做 FLIP + 锚点滚动补偿
7. **筛选切换**：按整页容器渐进加载模式重启网格（重建计划与页面高度，先揭示视口内行后逐行补载）；拍平行容器时行内照片 insertBefore 第一个游离项（保持展示顺序）
8. **提交**：忽略 CHANGELOG.md，版本号由用户决定；用户说「发布」才包含 CHANGELOG
9. **評論懶加載**：Waline CSS / `@waline/client@3` JS / 評論數據只在首次點擊懸浮評論按鈕時加載（不點擊頁面訪問零 Waline 請求），且先等待 Waline CSS `load` 完成再初始化內容以避免首幀散亂；頁面只渲染懸浮按鈕、面板骨架與 `#waline-config` JSON；`initComments` 只綁定點擊事件，SPA 換頁銷毀舊實例
