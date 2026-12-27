# 颜色、SCSS 与动画

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 颜色系统

### HSL 四元组（唯一定义色值的地方，`_tokens-color.scss`，2026-10-17 自 --rgb-* 分量迁移）
`defineColorHSL` 为每个颜色产出 `--x` 主值 + `--x-h/-s/-l` 分量；透明/派生色用
`hsla(var(--x-h), var(--x-s), var(--x-l), a)`，主值用 `var(--x)`。

```scss
:root {
    /* 展覽畫冊紙面（默認）：暖米白紙張 + 墨色 + 朱砂單一強調色（2026-12-18 視覺重構） */
    @include defineColorHSL(--color-bg, 42, 31%, 93.7%);
    @include defineColorHSL(--color-bg-secondary, 41, 30%, 89.4%);
    @include defineColorHSL(--color-bg-card, 42, 50%, 95.5%);
    @include defineColorHSL(--color-text, 45, 7%, 11%);
    @include defineColorHSL(--color-text-secondary, 38, 8%, 29%);
    @include defineColorHSL(--color-text-muted, 39, 8%, 39.5%);
    @include defineColorHSL(--color-accent, 7, 53%, 39%);
    @include defineColorHSL(--color-border, 39, 21%, 81%);
    @include defineColorHSL(--color-lum-curve, 36, 48%, 38%);
    ...
}
[data-theme="dark"] {
    /* 暖墨夜讀主題：深暖灰紙底 + 米白墨字 + 陶朱強調色（非科技藍黑） */
    @include defineColorHSL(--color-bg, 40, 7%, 9%);
    @include defineColorHSL(--color-accent, 9, 54%, 67%);
    ...
}
```

- 默認主題為展覽畫冊紙面（`baseof.html` 無本地存儲時寫入 `light`，不隨系統深色自動切換，也無 `prefers-color-scheme` 監聽）；`[data-theme="dark"]` 為暖墨夜讀可選主題；`[data-theme="light"]` 僅同步 `color-scheme: light`，紙面令牌由 `:root` 唯一提供
- 色相關係：紙面 bg 42° → 墨色/朱砂強調色 7°（暖調鄰近）；`--color-lum-curve` 主題化明度曲線（紙面 36° 暖赭 / 暗色 40° 暖金；JS 不持顏色字面量；R/G/B 通道色屬數據可視化身份色、rgb 計算值豁免）

### 语义颜色（派生自上方四元组）
- 透明度阶梯：`--alpha-1 … --alpha-6`（按 1/φ 逐级递推，0.618 / 0.382 / 0.236 / 0.146 / 0.090 / 0.056）；`--color-accent-*` 引用其中四档；純 UI 遮罩、燈箱控件與邊框使用該階梯
- 弱化文字：紙面 `--color-text-muted` 亮度 39.5%（對紙底/次層 ≥ 4.5:1 WCAG AA）；暗色 `--color-text-muted` 亮度 53%（對暗底/卡片 ≥ 4.5:1）
- 背景遮罩：`--color-nav-surface`（`--color-bg` 不透明紙面）、`--color-lightbox-bg`（燈箱固定暗色，取暗色 `--color-bg`）
- 叠加层：`--color-overlay-subtle`（暗=白 9% / 亮=黑 5.6%，遮罩/叠加用）
- 足迹地图：`--color-map-fill`（低精度陆地填充）、`--color-map-region-fill`（高精度省/国区块，单层实色）、`--color-map-region-hover`（暖灰悬停色块）、`--color-map-border`（边界/海岸线）
- 灯箱固定暗色主题：`.lightbox` 恒应用 `dark-theme-tokens`（不随站点明暗切换），背景 `--color-lightbox-bg`、文字/边框/控件/图表/保育标签均取暗色语义变量，`color-scheme` 同步为暗色；`--color-accent-*`、`--color-sat-curve`、`--color-clipping` 等派生 token 在暗色混入内重算，保证混入作用于后代时仍取暗色分量；背景遮罩中心不透明度 `--lightbox-veil` 恒为暗色档 56%；燈箱內部細線（面板/EXIF 分隔線、圖表括線、進度條軌道、縮略圖邊框、載入轉圈、圖表說明氣泡邊框、日誌引用虛線、滾動條滑塊）統一用固定暖灰 `--color-lightbox-line`（39, 9%, 34%，比暗色 `--color-border` 略淺）

---

## SCSS 规范

- **样式入口拆分**：`scss/main.scss`（全站）与 `scss/lightbox.scss`（灯箱专用，首次启动灯箱才加载）两个入口；不产出 CSS 的占位符/mixin 放 `base/_primitives.scss`（`_base.scss` 通过 `@forward` 转发），两入口共用同一份定义、不得复制；共享 mixin 包含灯箱详情区触发行/收起按钮/正文、可折叠区块 slot/expand（`lightbox-section-slot` / `lightbox-section-expand`）与 meta 小字（`meta-text-sm`）；灯箱双图标切换 `lightbox-icon-swap` 定义在 `_lightbox-core.scss`；主题切换样式独立为 `components/_theme-toggle.scss`，首頁日誌区块为 `pages/_home-journal.scss`，灯箱自定义滚动条为 `components/_lightbox-scrollbar.scss`
- 长度以 `em` 为单位（基于 16px）
- **间距唯一标尺**：`--space-2xs … --space-5xl`（见 `_tokens-space.scss`）是 margin/padding/gap 的唯一来源；`2xs/xs/sm` 保持 4px 基准，`space-base: 1em` 为锚，base 以上按 `--ratio-modular: 1.2` 逐级递推（lg 19.2px / xl 23.04px / 2xl 27.65px / 3xl 33.18px / 4xl 39.81px / 5xl 47.78px，16px 根字号）；新增间距先登记 token，禁止 1.6em/1.7em 这类字号换算沉淀值；页头底部留白统一 `--space-4xl`（约 39.8px），页头顶部留白 φ × `--space-4xl`（约 64.4px，顶部与底部约 φ:1）；正文内容底部为 `--space-footer-gap` = φ × `--space-4xl`（约 64.4px），与页脚 `margin-top` `--space-4xl`（约 39.8px）保持 φ:1，合计页尾留白约 104.2px。灯箱顶栏高度独立为 `--lightbox-topbar-height: 4em`，图片区/面板顶部留白引用它，不随间距标尺变化
- **字号唯一标尺**：`--ratio-modular: 1.2`（`_tokens-type.scss` / `_tokens-space.scss`）为唯一几何步进比，以 **base = 1em 为锚**——2xs 1/1.2³（≈0.579，目錄卡片輔助文字流體下限）/ xs 1/1.2²（≈0.694）/ sm 1/1.2（≈0.833）/ base 1 / lg 1.2 / xl 1.44 / 2xl 1.728（日志 h2 与「其他分類/系列」）/ 3xl 2.0736 / 4xl 2.48832；日誌 H1–H4 映射 4xl / 2xl / xl / lg，footer 与 sm 同值；**倍率固定写在 `:root`，不开放站点配置**——hugo.toml 只暴露 `baseFontSize`，各档位随根字号等比缩放；模板/样式不再写字面量字号，展示级 3em/6em（轮播大屏标题、空状态图标、404 大字）为唯一例外
- **字距標尺**：`--tracking-base: 0.01em` 為錨，按 `--ratio-modular: 1.2` 幾何級數定義 `--tracking-1…15`（編輯標題多用 `--tracking-4`，英文索引/標籤用 `--tracking-14/15`；日誌三點分隔符間距改用間距標尺 `--space-2xl`）；所有 `letter-spacing` 一律引用 token，不寫字面量（2026-12-19）
- **行高语义组**：`--leading-none`（1，数字/图标）、`--leading-tight`（1.3，紧凑卡片）、`--leading-heading`（1.5，小标题）、`--leading-body`（= `--ratio-golden` 1.618，正文）、`--leading-relaxed`（1.8，元信息/辅助文本）、`--leading-reading`（2，日誌正文与长篇阅读）；SCSS 不再写行高字面量
- **字体栈**：`--font-heading/body/footer/meta` 来自 `[params.typography]`；标题与正文栈首位是 Glyph Correction（仅 `·` `—` `•` `…` 四个纠正字形，必须排在 Amstelvar 前，后者同样覆盖这些码位），其后为 Amstelvar 可变字体（轴值按参考实现手调：正文轴写在 `_base.scss` 的 `body`，标题轴 `amstelvar-title` 混入 `%section-heading`，日誌年份轴 `amstelvar-list-year` 在 `_primitives.scss`），中文回落 I.MingCP；页脚与元信息用 LXGW WenKai TC（2026-12-03）；`--font-mono` 固定为自建字体库的 JetBrains Mono（拉丁等宽）+ LXGW WenKai TC 回落，画册版式全站使用，`head.html` 全站以 `media=print onload` 异步加载；代码与数字/技术值（拍摄档案统计数字、日誌归档日期、图注 EXIF、筛选标签）使用（2026-12-09）；字重语义 token `--weight-regular: 400` / `--weight-semibold: 600`（`@font-face` 描述符除外）
- **标尺自检**：间距、字号、`width/height/top/right/bottom/left` 的 `em/rem` 字面量由 `tools/style-lint/check_style.py` 拦截；断点由 `tools/style-lint/check_breakpoints.py` 校验 JS 常量、CSS 媒体查询与 `--layout-tier` 入口/出口滞回；CSS 变量由 `tools/style-lint/check_tokens.py` 校验所有 `var(--x)` 都有定义（JS/模板动态变量显式白名单）；几何配对、发丝级、媒体/数据尺寸等真例外在同一行注释写 `style-lint-ignore`，不允许无标记放行
- **正文代码与列表**：`.journal-content` 使用 `content-code` mixin——行内 `code` 为灰底小标签（`--font-mono`，字号 `--size-sm`（0.833em，随所在文字上下文缩放）），`pre` 为灰底卡片块（内边距、横向滚动；`pre code` 去双层底）；Hugo 高亮用 Chroma class 输出，关键字/字符串/注释/数字等颜色统一引用主题 token，亮暗主题同步，不使用内联 Monokai 色；代码块带 inline 行号（muted、不可选中）；UL/OL 恢复浏览器标记，颜色与正文一致（2026-12-09）
- **组件尺寸标尺**：图标 `--icon-xs/sm/md/lg/xl` 按 `--ratio-modular: 1.2` 五档、`--icon-md: 1em` 为锚（xs 1/1.2² ≈ 0.694 / sm 1/1.2 ≈ 0.833 / md 1 / lg 1.2 / xl 1.44）；控件 `--control-sm: 2.5em`，`--control-md` = 2.5em × 1.2 = 3em；头像 `--avatar-sm: 4em`（友鏈卡片）/ `--avatar-lg: 6em`（關於頁）；`--header-height: 4.5rem` 供导航高度、页面上边距与日誌锚点滚动预留共用
- **圓角與陰影（畫冊扁平方向，2026-12-18 視覺重構；2026-12-23 清理）**：全站無圓角（圓形控件直接用 `50%`），不再保留 radius / shadow 令牌；僅原生按鈕、全局焦點輪廓與 Waline 外部樣式保留少量 `border-radius: 0` 覆寫，其餘元素不寫 `border-radius`；全站不使用投影、浮起、發光邊框或毛玻璃（燈箱背景僅為模糊照片 + 主題底色徑向遮罩）
- **CSS containment**：`.masonry-row` / `.photo-card` / 日誌正文 `figure` 使用 `contain: layout style`，隔离局部布局与样式计算；**不使用 `contain: paint` / `content-visibility`**——paint containment 會裁掉卡片內容／對齊視覺，瀑布流已有行級懶加載、日誌图片也有 lazy-load，无需再引入 content-visibility
- **黄金分割比例**：`--ratio-golden: 1.618`（`:root`）用于标题/留白的比例关系——首頁封面主副標題採展示級大標題 + 正文小字強對比、首页区块标题 = 卡片标题 × φ、画廊页头上留白 = 下留白 × φ、灯箱简行间距 = EXIF 行距 / φ、日志小标题上 = 下 × φ；**页头通用节奏**：所有 `page-header` 与日志页头顶部留白 φ × `--space-4xl`、标题下总留白 `--space-4xl`（约 φ:1）；页头不画标题底边线，内容容器不再叠加顶部留白，照片页与日志页共用同一套边距；**正文上下节奏**：内容顶部 φ × `--space-4xl` : 页尾 φ × `--space-4xl` + 页脚 margin-top `--space-4xl`（约 104.2px）
- `transition` 不写 `all`，明确列出属性
- 重复样式合并共享选择器
- **严禁硬编码颜色值**（`#xxx`、`rgba(数字)`、`rgb(数字)`）——所有颜色必须通过 `var(--color-*)` 引用
- 新增颜色先在 `_tokens-color.scss` 的 `:root` 中经 `defineColorHSL` 定义为 HSL 四元组，再在样式文件中 `var()` 引用
- 颜色值统一 `hsl()` 格式（不用 hex）；带透明度用 `hsla(var(--x-h), var(--x-s), var(--x-l), a)`

---

## 动画规范

### 缓动曲线

| 变量 | 值 | 用途 |
|---|---|---|
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | 标准缓出（transition/animation 共用） |
| `--ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | hero/panel/image 柔和入场 |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 弹性缓出（轻微回弹） |
| `--ease-out-cubic` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | 图表 easeOutCubic |

### 过渡语义组

| 变量 | 值 | 用途 |
|---|---|---|
| `--transition-standard` | `var(--duration-300) var(--ease-in-out)` | 标准交互/组合过渡（颜色/边框/背景/透明度并入） |
| `--transition-micro` | `var(--duration-200) var(--ease-default)` | 微交互/按压/短淡入 |
| `--transition-layout` | `var(--duration-350) var(--ease-in-out)` | 尺寸/展开/轮播几何/FLIP（JS FLIP 350ms 对齐；页面/菜单滑动并入） |
| `--transition-lift` | `var(--duration-500) var(--ease-spring)` | hover/按压弹性反馈 |
| `--transition-reveal` | `var(--duration-600) var(--ease-default)` | 图片/占位图/面板入场 |
| `--transition-reveal-quick` | `var(--duration-400) var(--ease-default)` | 行/小元素入场 |
| `--duration-800` | `0.8s` | 封面圖片懸停緩慢縮放 |
| `--transition-chart` | `var(--duration-400) var(--ease-out-cubic)` | 图表 |

- 保留特例：轮播标题 `1.2s`、统计/加载动画 `0.8s`、灯箱背景板 `0.75s`、瀑布流重启行淡出 `0.12s`、进度条/自动播放动态时长；不与通用组强行合并。
- JS 内联 transition（灯箱/SPA 换页/移动导航）引用同一组 token；`FLIP_DURATION` 350ms 与 `--transition-layout` 对齐。
- 时长源与曲线分离：`--duration-200/300/350/400/500/600/800` 只表示毫秒时长；上方 transition token 只做 `duration + ease` 组合，消费方引用 transition 组；0.35s 档保留以对齐 FLIP 350ms。

### 动画原则

- **畫冊靜態方向（2026-12-18 視覺重構）**：取消卡片懸停上浮/陰影/光暈、頁面載入上浮與輪播文字上浮；只保留色彩/邊框的緩慢過渡與圖片極輕微放大（`scale(1.02)`、0.8s 缓出）；滾動揭示只做透明度淡入
- **布局动画**（FLIP resize、列数切换）用标准缓出，避免弹簧回弹造成抖动
- **CSS animation 与 transition 互斥**：同一元素上 `animation` 中的属性会覆盖 `transition`，避免在需要 hover transform 的元素上用含 `transform` 的 animation
- FLIP Play 阶段显式设置 `el.style.transition` 为平滑曲线，`transitionend` 后清理，让 CSS hover 过渡恢复正常
- **瞬态溢出裁剪用窗口类**：仅动画期间存在的 transform 溢出（FLIP Invert 摆回旧位）裁剪用 JS 挂摘类（`.is-flipping` 先例：动画期间挂、收尾摘），不静态 `overflow` 裁剪
- 懒加载图片用 `filter: blur(10px)` → `blur(0)` + `opacity` 过渡实现模糊渐清；**瀑布流照片卡与日誌正文圖片例外（兩處統一）**——底层铺服务端烘焙模糊的 LQIP（不再前端转黑白），主图 `is-loaded` 后播放一次 `slowFadeIn`（0.6s 去饱和+收模糊，无黑白过渡/辉光），占位层同步 0.6s 退场；**評論區（`[data-waline]`）圖片亦關閉該模糊效果**——Waline 表情圖以 `loading="lazy"` 由客戶端晚於 `lazy-load` 初始化插入、永不標記 `is-loaded`，不覆蓋會令表情面板整片模糊（`_comments.scss`）；**动画只播一次**——`animationend` 后 JS 打 `is-animated`，`.is-loaded:not(.is-animated)` 才匹配动画规则，跨档换列/筛选重启移动卡片节点时不再重播（2026-11-14）
- **SVG 陷阱**：CSS transform 会覆盖 SVG attribute transform——光点位置 translate 放内层 `<g>` attribute、弹入 scale 放外层 `<a>` CSS（`transform-box: fill-box`）
- **`prefers-reduced-motion`**：地图弹入/脉冲关键帧包在 `no-preference` 媒体查询内；JS 侧 matchMedia 同步跳过动画与脉冲环

### 入场动画

- `fadeInUp` / `fadeInDown`：只含 `opacity`（0→1），不含 `transform`
- 交错延迟：`animation-delay` 递增（如 `0.06s × index`）
- 滚动揭示：`IntersectionObserver` + `.is-visible` class（图片懒加载等）

### 页面切换（SPA 导航）

- `page-transition.js` 拦截站内链接点击，先 `fetch` 新页面 HTML（旧页面保持、进度条即时推进），再替换 `.main-content`；当前地址完全相同的链接拦截但不导航（不重复 pushState/fetch/滚顶），带 hash 的链接放行给原生锚点；同页 hash 导航产生的 `popstate` 不重新 fetch 主内容（否则 `commitPage` 的 `scrollTo(0,0)` 会把锚点滚动重置回顶部；筛选参数的 back/forward 仍走 SPA 重新应用）
- 主内容替换用 `DOMParser` 解析后的 `document.importNode` + `replaceChildren`，不再 `innerHTML` 重解析；保留 `application/json` / `application/ld+json` 数据脚本（足迹地图数据、JSON-LD），移除可执行脚本与内联 `on*` 事件属性（可执行脚本由 `initPageModules` 统一初始化；初始首屏的轮播 AVIF 内联兜底保留，SPA 换页后由常驻 `avif-fallback` 接管）
- header、footer、lightbox 等（位于 `.main-content` 外部）不重载
- History API 管理 URL，支持浏览器前进/后退；**后退/前进回到访问过的页面时恢复离开时的滚动位置**（按 path+search 记忆、`history.scrollRestoration` 设为 manual 由本模块接管；点击链接进入新页面仍回顶；瀑布流页等 `masonry-ready` 建立完整高度后再滚，等待期间用户主动操作则放弃恢复）；**整页刷新同样恢复**——`pagehide` 把位置按 path+search 存入 `sessionStorage`，仅 reload 导航读取，避免 manual 关闭原生恢复后刷新回顶
- 内容就绪后：淡出 → 替换 → 淡入（`transitionend` + 超时兜底）；不再在 fetch 之前固定等待 150ms；`navSeq` 作废被取代的旧导航
- 切换后自动更新导航 `active` 状态、关闭移动端菜单
- JS 初始化拆分为全局模块（`headerScroll`/`mobileNav` 仅首次执行）和页面模块（每次切换执行）
- 带全局监听器的模块均加守卫防止重复注册；换页后必须释放对旧网格子树的引用（观察器断开/监听清理）

