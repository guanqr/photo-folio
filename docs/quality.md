# 无障碍、SEO 与关键行为

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 无障碍

- skip-to-content 跳转链接（`.skip-link`），`:focus-visible` 全局焦点样式
- 内容页面每页恰好一个 `h1`：首页主标题用 `h1`，详情/列表页标题由 `page-header` 输出 `h1`，日誌页由自身主栏页头输出 `h1`；「關於本站」由头像旁的作者名（`.about-name`）输出 `h1`
- 所有 aria-label 通过 `{{ i18n }}` 引用，严禁硬编码（JS 动态构建的 aria-label 用 i18n 格式串占位符替换，如地图光点）
- 灯箱标题（`#lightbox-caption`）带 `aria-live="polite"` + `aria-atomic`：切图后标题变化由读屏播报，同时仍作为对话框的 accessible name
- 筛选胶囊、地图光点支持键盘聚焦/回车
- 懸浮評論面板（`components/comments.html` / `comments.js`）：按鈕帶 `aria-expanded` / `aria-controls`，面板為 `role="dialog"` + `aria-modal` + `inert` 離屏隱藏；打開聚焦關閉按鈕、Esc/遮罩/關閉按鈕關閉並歸還焦點到觸發按鈕，打開期間鎖定頁面滾動；層級低於燈箱（`--z-comments: 1010` < `--z-lightbox: 9999`）

## SEO

- `head.html` 包含 meta description、canonical、Open Graph（`og:*`）、Twitter Card；SPA 导航后 `page-transition.js` 从新页面 head 同步这些页面级标签（canonical/OG/Twitter/description/RSS alternate），站点级样式/字体/JSON-LD 不动；例外是按需等宽字体（`data-page-font` 标记的 stylesheet link）——目标页 head 需要而当前尚未加载时补注入，避免从首页 SPA 进入日誌/拍攝檔案页时 JetBrains Mono 未加载、刷新才生效（2026-12-16）
- OG/Twitter 图片：页面 `.Params.cover` 优先；无 cover 的首页/全部作品/系列/足迹/关于回退展示顺序最前的精选（无则作品首张）
- RSS 只保留首页合并 feed（`/index.xml`，照片 + 日誌）；section 输出设为仅 HTML，不再生成空的 `/section/index.xml` 与 `rel=alternate`；页脚版权行末尾以「·RSS」链接指向该 feed（`params.enableFooterRss` 开关，文案与分隔符走 i18n）；链接以新窗口打开（`target="_blank" rel="noopener"`，避免离开站内页面去显示 XML，且 SPA 导航拦截会放行该链接）
- 订阅源每张作品、每篇日誌各一条，照片与日誌各自取最近 `feedCount` 条后按发布时间倒序合并输出（最多 2 × `feedCount` 条）：作品用 `published`（缺失回退 `time`），日誌用 `date`；`guid` 作品用 `src`、日誌用 `Permalink`（稳定唯一）。作品链接指向灯箱深链 `/archives/?p=<slug>`——补发旧拍摄日期的作品也会成为新条目；描述文本给出「地點 · 日期 · 焦距 · 光圈 · 快門 · 感光度」并以 `<br />` 另起一行附「來源：」+ 同一深链（读者端通常只渲染描述、看不到 item link）。日誌条目给出日期、纯文本摘要（front matter `description` 优先，否则 `Summary` 去标签）并另起一行附「閱讀全文：」+ 原文链接；正文不输出（图片走 `data-src` 懒加载，阅读器不显示）。`<description>` 按转义 HTML 输出（文本先 `htmlEscape`、换行替换为转义 `<br />`）——多数阅读器按 HTML 渲染描述，纯文本换行会被折成空格（2026-12-07）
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
9. **評論懶加載**：Waline CSS / `@waline/client@3` JS / 評論數據只在首次點擊懸浮評論按鈕時加載（不點擊頁面訪問零 Waline 請求）；頁面只渲染懸浮按鈕、面板骨架與 `#waline-config` JSON；`initComments` 只綁定點擊事件，SPA 換頁銷毀舊實例
