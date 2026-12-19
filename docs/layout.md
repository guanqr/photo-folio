# 瀑布流布局与响应式

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 布局实现

### 架构
- **固定欄等寬自然高度網格（2026-12-19 畫冊重構，參考 photo vogue）**：每行固定欄數（`getColumnCount`：≤500 1 欄、501–768 2 欄、≥769 3 欄），每欄等寬 `fixedCellWidth = floor((W − gap×(cols−1)) / cols)`；**所有照片寬度相同、高度按照片自身寬高比自然計算（不裁切、不拉伸）**；同行頂部對齊、列與列水平對齊不交錯，每行高度 = 該行最高照片 + 圖注高 + 邊框，短圖版下方留紙面白邊；不再是自適應等高拼行，也不再縱向錯落堆疊
- **圖版圖注計入行高**：每張照片下方單行圖注——左側襯線標題（可省略號截斷）、右側拍攝省份與日期（`location · YYYY.MM.DD`，省份用 `--font-meta`、日期用 `--font-mono`，皆 `--size-xs` 淡墨小字不換行；缺項自動省略），固定高度 `--photo-caption-h: calc(--space-lg × φ)`，EXIF 留在燈箱詳情；`rowLayout` 存每行 `top/h/totalH/cellW/imgW/imgHeights`，視口範圍/漸進補行/整頁高度/FLIP 舊矩形均以行 `totalH`/`imgHeights` 為準；JS 以 CSS 變量單源讀取圖注高，並寫入 `item.style.width` 固定卡片寬
- 布局容器 `.masonry-grid`：初始化后加 `.is-virtual`（`position: relative; display: block`，高度由 JS 设为行计划总高），**每个引擎行一个显式绝对定位 `.masonry-row` 容器**（`display: flex; align-items: flex-start`，水平 gap 与目录卡片共用 `--grid-gap`）；`.masonry-item` 行内左→右 = 展示顺序（分片内新→旧，手动调序优先）
- 照片间距使用流體 `--grid-gap`（`clamp(--space-xs, calc(--space-xs + (min(100vw, --container-width) − 31.25em) × 0.02867), --space-2xl)`：窄屏 8px 小於頁邊距 16px，於寬屏容器上限收斂至約 27.65px）；目錄卡片 `column-gap: --grid-gap`，行距改用獨立流體 `--card-row-gap`（下限 `--space-xl` 約 23px，於寬屏容器上限增至 φ × `--space-2xl` 約 44.7px）；卡片標題字號與圖文間距亦在兩列區間流體收縮（標題 `--size-base` 16px → `--size-lg` 19.2px、圖文間距 `--space-sm` → `--space-base`，768px 恢復原值）；瀑布流 JS 讀取計算後的 gap，resize/重建前清 gap 快取以實時響應流體間距（**勿硬编码回退值**）
- **整组计划一次算好**：每批按顺序切分為 cols 張（末批可不足）；跨档位 resize 重新规划整组
- **绝不拉伸、绝不粗暴裁切**：盒子严格按照片自身比例设置，`object-fit: contain` 仅兜底取整误差；`fixedCellWidth` 向下取整确保每欄 + 間距不超容器寬
- **容器不成为滚动容器**：`.masonry-container` 用 `overflow-x: clip`（不是 `hidden`）裁横向溢出——`hidden` 会让 `overflow-y` 退化为 `auto`，虚拟网格高度的取整余量在容器内部生成纵向滚动条，滚动条出现/消失改变网格宽度、引发瀑布流抖动；`clip` 只裁切不产生滚动条
- 网格图片 `max-width: none`（宽度由 JS 精确给定，避免 flex 循环尺寸依赖）；img 引用缓存于 item 上（resize 逐帧避免子树查询）

### 加载策略（整页容器 + 渐进加载）
- **整组行计划 + 完整页面高度**：初始化按 `width/height` 与当前宽度一次算完整组行计划（`planItems` / `plan`）与每行 top（`rowLayout`），网格高度设为总高——滚动条长度从一开始就覆盖全部照片，可直接拖到底
- **初始化前两行占位**：baseof/SPA 换页给网格加 `is-masonry-pending`，按当前档位以 `aspect-ratio` 预留两行 3:2 照片高度（md/lg 3 列 → `9/4`、sm 2 列 → `3/2`、xs 1 列 → `3/4`，图注另计）；masonry-ready 或 4s 兜底后移除。用于避免空网格高度 0 把页尾 `related-cards` 标题顶进视口；不隐藏 related-cards，保持其原有懒加载/淡入；无 JS 时无该标记
- **首屏只揭示可见窗口**：`initialRowCount` 累计行高到当前可见高度即停，不额外预载；网格在首屏下方时初始为 0，滚近后由补载逻辑处理。首屏行进入串行渲染队列，一次只建立一行（图片请求与入场都逐行）；行容器绝对定位（`.masonry-grid.is-virtual`，`top` 取计划位置）
- **刷新恢复滚动位置**：网格顶部已在视口上方时，首屏只揭示当前视口内的行并逐行建立（不从顶部前缀开始，避免恢复位置走 instant 分支而无动画）
- **正常下拉逐行补载**：下一行至少 `rowLoadRatio`（缺省 0.75，即四分之三高度；可由 `[params.grid].rowLoadRatio` 覆盖）进入视口后才从已渲染前缀逐行建立；未渲染卡片留在隐藏池（`is-hidden`、无 `src`、不请求图片）
- **瀑布流入口预加载**：归档/分类/系列/足迹页在 `<head>` 预加载 `list` 入口 bundle（`entry-bundle.html` 与 `#js-entry-urls` 共用缓存结果），避免冷缓存慢网下等核心 bundle 执行后才下载入口、先触发 4s 兜底
- **首行 LCP 预载**：`[params.card-grid].lcpPreload`（默认 4）把前 N 张卡片的 `img` 在 HTML 里直接写 `src`（仍保留 `data-src` 供灯箱/懒载），首张 `fetchpriority=high`；preload scanner 不再等 defer bundle 执行才看到图片，`0` 关闭
- **跳到未渲染区域只补视口内的行**：拖滚动条越过已渲染内容时只把视口内的行加入队列；队列一次只建立一行（图片请求与入场都逐行），不把中间空档全部加载
- **已渲染行保留**：滚过的行不回收（滚回不闪）；行内逐张 60ms 淡入，图片未到时由 LQIP 模糊底图占位
- **筛选重启 / 深链稳定**：`restartMasonryGrid`（`masonry-filter.js`）重建整组行计划与页面高度（120ms 淡出衔接），按当前视口揭示后交回逐行补载；`restartPromise`（`masonry-state.js`）在重启完成后释放，`?p=` 深链等待稳定后直接渲染目标所在行（instant）、滚入视口打开，目标不在筛选集合时静默放弃；SPA 换页清理未执行的筛选重启定时器
- **模糊占位（LQIP）**：每张卡片经 `--photo-blur` 注入 OSS 端生成的低清占位图（`placeholder` 宽 64px WebP、服务端烘焙高斯模糊、体积很小，带照片内容哈希随换图更新；URL 构造唯一实现 `utils/photo-blur-url.html`，photo-card 使用），由 `.photo-trigger::before` 独立伪元素承载并铺在底层；主图 `is-loaded` 后播放一次 `@keyframes slowFadeIn`（0.6s 去饱和收模糊，无黑白/辉光过渡），占位层同步 0.6s 退场（`:has` 感知 is-loaded）；不再前端转黑白、不做缩放。占位图仅在卡片进入渲染时请求（`display:none` 的隐藏作品不预取）；尺寸/质量/模糊半径见 `[params.imageSizes]` 的 `placeholder` / `placeholderQuality` / `placeholderBlur`；无 CDN 或 `src` 为绝对 URL 时不生成占位（`img-url` 对绝对 URL 原样返回，占位会退化成全尺寸原图）
- **SPA 换页监听器清理**：masonry 的 ResizeObserver、窗口滚动监听、筛选的窗口 resize 监听必须模块级单例（只挂一次）或初始化时断开旧的；窗口监听读取当前文档中的网格，换页后自动作用于新网格

### resize
- **同档位冻结缩放**：同档位内行成员冻结，只按新宽度重算行高、行容器 top 与图片尺寸，布局实时跟随；跨档位（带滞回）重新规划整组行并做 **FLIP**（`masonry-flip.js`；对视口内已渲染卡片记录旧矩形 → 重排 → Invert → Play，0.35s 标准缓出）——同时记录视口内最上方已渲染照片的视口偏移，重排后滚动补偿回原位，内容不跳动；新进入视口的卡片按旧行计划矩形参与 FLIP（从原布局位置移入，而非淡入）；重建前可见、重排后落入视口外的卡片临时渲染其新行参与 FLIP，动画结束后收回隐藏池；`prefers-reduced-motion` 跳过全部动画
- **rAF 逐帧重排（无 debounce）**：每帧最多执行一次；宽度/档位未变但视口高度变化（全屏/F11/拖高窗口）时仍按新视口补行；跨档位重建后按视口补行（instant），再交回逐行补载

### 照片卡片
- `.photo-card`：直角、无边框、无阴影（画册扁平方向）；悬停时标题转 `--color-accent`、图片 `scale(1.02)`（仅可悬停设备），不再整卡上移或边框光晕
- `.photo-trigger`：统一 div 容器，`position: relative`，`overflow: hidden`
- **卡片图注常显**：图片下方单行 `--photo-caption-h`（φ × `--space-lg`）图注，左侧标题（可省略号截断）、右侧地点 · 日期（`photo.location`、i18n 完整日期，`--font-meta` / `--font-mono`，空项自动省略）；完整元信息（地点/分类/日期/EXIF）经 `.photo-card` 的 `data-title` / `data-place` / `data-category` / `data-date` / `data-focus` / `data-aperture` / `data-shutter` / `data-iso` / `data-camera` / `data-lens` 传给灯箱（不再使用 `data-exif` 聚合属性）
- 所有照片（含组照封面与内页）均为普通卡片，点击触发 Lightbox；点击委托守卫排除 `<a>` 内元素（卡片内部不再有系列链接）

---

## 排布算法（固定欄自然高度）

瀑布流是本站的核心排版：照片保持自身宽高比，不拉伸、不裁切；固定欄等寬網格每行恰 `cols` 張（末行可不足），同行頂部對齊、高度按各自比例自然計算。实现集中在 `themes/photofolio/assets/js/masonry.js`（编排）与 `masonry-flip.js` / `masonry-filter.js`（跨档动画 / 筛选重启）、`masonry-layout.js`（纯数学）、`masonry-state.js`（网格状态单源，WeakMap 按网格隔离），以下是完整计算口径。

### 输入与常量

- `W`：网格可用宽度 = `floor(实际宽度) − 2px` 安全余量（吸收小数边框、滚动条出现等造成的行宽波动）
- `gap`：行内照片间距，读取计算样式的 `columnGap`（流体 `--grid-gap`）
- `border2` / `borderV`：卡片左右 / 上下边框总宽（画册卡片无边框，当前为 0）
- `captionH`：图注固定高度，以探针读取 `--photo-caption-h` 解析后的像素值
- `rᵢ`：每张照片的宽高比 `width / height`——构建期由照片管线写入照片分片，模板渲染为 `width/height` 属性，布局无需等待图片加载

### 分欄与行高

檔位 `tier` 映射列數 `getColumnCount`：xs=1 欄、sm=2 欄、md=3 欄、lg=3 欄（见下方响应式表）。档位带滞回：升档需越过 521 / 789 / 1021px，降档按 501 / 769 / 1001px，避免断点附近来回跳动。

按展示顺序每 `cols` 张切分为一行（`partitionRows`），末行可不足 `cols` 張。单欄宽度：

`cellW = fixedCellWidth(W, cols, gap) = max(1, floor((W − gap × (cols − 1)) / cols))`
`imgW = max(1, cellW − border2)`

第 k 张图片高度按其自身比例：

`imgHₖ = max(1, round(imgW / rₖ))`

行高取本行最高图片 + 图注 + 卡片上下边框：

`totalH = max(imgHₖ) + captionH + borderV`

行 `top` 从 0 开始逐行累加 `totalH + gap`，`planHeight` 为最后一行底边（不含尾部 gap）。短图版下方保留纸面白边，下一行从本行最高点之下开始，列与列水平对齐不交错。

### 行宽分配与防换行

- `fixedCellWidth` 向下取整，保证 `cols × cellW + (cols − 1) × gap ≤ W`；`item.style.width = cellW`、`img.style.width = imgW`，避免图注文本把 flex 项撑宽
- `object-fit: contain` 仅兜底亚像素取整，不裁切构图
- 行容器绝对定位，`top` 按行计划逐行写入；`itemRectInPlan` 复用同一 `fixedCellWidth` 与 `imgHeights` 计算跨档 FLIP 旧矩形

### 整页计划与渐进加载

初始化时按当前宽度一次算好全部作品的行计划与每行高度，网格高度设为总高度——滚动条从一开始就覆盖完整页面；首屏只建立可见窗口内的行，之后滚动逐行建立（串行队列，一次一行），未渲染的卡片不加载图片。同档位窗口变化只按新宽度重算行高与位置（行成员冻结、实时无动画）；跨档位重新规划整组行，对视口内已渲染卡片做 FLIP（0.35s 标准缓出）并保留锚点滚动补偿，内容不跳动；新进入视口的卡片按旧行计划矩形参与 FLIP（从原布局位置移入），重建前可见、重排后落入视口外的卡片临时保留并滑出后再收回；`prefers-reduced-motion` 跳过全部动画。

## 移动端导航

- 汉堡按钮：`visibility + opacity` 替代 `display:none`（0.3s 淡入淡出）
- 菜单动画：JS 点击时动态注入 `transition`，`transitionend` 后清除
- 断点跨越时不设过渡，防止闪烁；**跨断点切换为抽屉式且同步**：宽→窄文字整块向右滑出、在内容右缘（= 最右侧汉堡图标右缘）裁切，汉堡与文字**同时淡入**（不再延迟到文字消失后），明暗主题按钮同步右移；窄→宽文字滑回、汉堡以绝对定位同时淡出（不占布局）、主题按钮同步左移；文字不做透明度淡出
- 窄屏子菜单（手风琴）：展开高度由 `nav-dropdown.js` 实测 `.nav-dropdown-inner.scrollHeight` 写入 `--nav-dropdown-h`，CSS `max-height` 引用该变量；`resize` / `orientationchange` 时对已展开项重测，不设固定 `10em` 上限
- 菜单文字左侧显示图标（`hugo.toml` 中 `[menu.main.params]` 配置 `icon`），宽屏隐藏，窄屏可见
- 图标 `--icon-sm`（1/1.2 ≈ 0.833em），`translateY(-0.05em)` 微调对齐文字；下划线在 `.nav-text` 上，不涉及图标

---

## 整页容器与渐进加载

- 网格高度 = 整组行计划总高，滚动条一开始就覆盖全部照片；行容器绝对定位、按计划 top 摆放
- 首屏只揭示可见窗口内的行（不额外预载）
- 滚动/resize 监听 + rAF 节流：正常下拉时下一行至少 `rowLoadRatio`（缺省 0.75）进入视口才从已渲染前缀逐行补载；拖到未渲染区域只补视口内的行；未渲染行留在隐藏池，不请求图片
- 所有补行都进入串行渲染队列：一次只建立一行（移入卡片、赋 src、排淡入），下一行在上一行最后一张开始淡入时建立（无额外行间停顿，与改造前每张 60ms 连续接续的节奏一致）；刷新恢复滚动位置时只揭示当前视口内的行并逐行建立
- 已渲染行保留（不回收）；滚回不闪
- `baseof.html` 同步 inline script：解析阶段即标记全部作品 `is-hidden`，阻止浏览器在 JS 接管前按原始尺寸撑高页面；`initMasonry` 按可见窗口揭示；bundle 失败时 4s 看门狗拆掉行容器、放出全部卡片
- 可重入：滚动监听模块级单例（只挂一次）；换页后自动读取当前文档中的新网格

---

## 响应式断点

| 断点 | 瀑布流每行張數 | 导航 |
|---|---|---|
| ≤500px | 1 欄 | 汉堡菜单 |
| 501–768px | 2 欄 | 汉堡菜单 |
| 769–1000px | 3 欄 | 水平菜单 |
| >1000px | 3 欄 | 水平菜单 |

- 档位命名与滞回：`--layout-tier` 取 xs（≤500）/ sm（501–768）/ md（769–1000）/ lg（>1000）；升档需越过 521/789/1021（CSS `--layout-tier-exit`），降档按 501/769/1001（`--layout-tier`）；JS 只读变量并映射为数值等级比较；CI 由 `tools/style-lint/check_breakpoints.py` 校验 JS 常量、CSS 查询与出口 +20px 滞回
- 间距全断点统一 `--grid-gap`（流体）；≤768px 容器 padding 缩小为 1em；桌面上层导航字号 `--size-base`、下拉二級 `--size-sm`（窄屏主導航 `--size-base`、二級 `--size-sm`），確保主導航大於二級

