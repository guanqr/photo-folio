# 颜色、SCSS 与动画

> 迁自 `.claude/CLAUDE.md`（2026-11-16）；行为变更时同步更新本文件。文档索引见 [README.md](README.md)。

## 颜色系统

### HSL 四元组（唯一定义色值的地方，`_tokens-color.scss`，2026-10-17 自 --rgb-* 分量迁移）
`defineColorHSL` 为每个颜色产出 `--x` 主值 + `--x-h/-s/-l` 分量；透明/派生色用
`hsla(var(--x-h), var(--x-s), var(--x-l), a)`，主值用 `var(--x)`。

```scss
:root {
    /* 固定暗色分量（不随明暗主题切换，仅 :root 定义；灯箱/轮播引用） */
    @include defineColorHSL(--dark-card, 207.3, 18.6%, 11.6%);
    @include defineColorHSL(--dark-text, 0, 0%, 91%);
    @include defineColorHSL(--dark-accent, 172.5, 25.2%, 58%); /* teal；bg −30° */
    @include defineColorHSL(--dark-lum-curve, 52.5, 89.9%, 61%); /* accent −120° */
    ...
    /* 主题色（暗色默认值；亮色值见 [data-theme="light"]，无 JS 时由 prefers-color-scheme: light 兜底） */
    @include defineColorHSL(--color-bg, 202.5, 22.2%, 7.1%);
    @include defineColorHSL(--color-bg-card, 207.3, 18.6%, 11.6%);
    @include defineColorHSL(--color-accent, 172.5, 25.2%, 58%);
    @include defineColorHSL(--color-white, 0, 0%, 100%);
    @include defineColorHSL(--color-black, 0, 0%, 0%);
    ...
}
[data-theme="light"] {
    @include defineColorHSL(--color-bg, 214.3, 30.4%, 95.5%);
    @include defineColorHSL(--color-accent, 184.3, 40.9%, 31.2%);
    ...
}
```

- 色相关系：暗色 `color-bg` 202.5 → `color-accent` 172.5（Δ30°）→ `--dark-lum-curve` 52.5（Δ120°）；亮色 `color-bg` 214.3 → `color-accent` 184.3（Δ30°）；只改 hue，S/L 不变
- 直方图明度曲线金色为固定四元组 `--dark-lum-curve`（JS 不持颜色字面量；R/G/B 通道色属数据可视化身份色、rgb 计算值豁免）

### 语义颜色（派生自上方四元组）
- 透明度阶梯：`--alpha-1 … --alpha-6`（按 1/φ 逐级递推，0.618 / 0.382 / 0.236 / 0.146 / 0.090 / 0.056）；`--color-accent-*` 引用其中四档；纯 UI 遮罩、灯箱控件、轮播遮罩、卡片悬停、阴影与边框使用该阶梯；文字透明度与数据可视化分段底色保留组件值，不强行套用
- 暗色弱化文字：`--color-text-muted` / `--dark-text-muted` 亮度 49%，对暗色 bg 对比度 4.53:1（達 WCAG AA）；亮色 `--color-text-muted` 保持 43.9%
- 背景遮罩：`--color-header-bg`(0.85)、`--color-nav-surface`(不透明)、`--color-lightbox-bg`(纯黑)
- 叠加层：`--color-overlay-subtle`（暗=白 10% / 亮=黑 5%，遮罩/叠加用）
- 足迹地图：`--color-map-fill`（低精度陆地填充）、`--color-map-region-fill`（高精度省/国区块，单层深色实色）、`--color-map-region-hover`（省/国悬停色块，旧版叠加色）、`--color-map-border`（边界/海岸线）
- 灯箱固定暗色：组件内重新声明语义变量，取值自 `--dark-*` 固定四元组

---

## SCSS 规范

- **样式入口拆分**：`scss/main.scss`（全站）与 `scss/lightbox.scss`（灯箱专用，首次启动灯箱才加载）两个入口；不产出 CSS 的占位符/mixin 放 `base/_primitives.scss`（`_base.scss` 通过 `@forward` 转发），两入口共用同一份定义、不得复制
- 长度以 `em` 为单位（基于 16px）
- **间距唯一标尺**：`--space-2xs … --space-6xl`（见 `_tokens-space.scss`）是 margin/padding/gap 的唯一来源；`2xs/xs/sm` 保持 4px 基准，`space-base: 1em` 为锚，base 以上按 `--ratio-modular: 1.2` 逐级递推（lg 19.2px / xl 23.04px / 2xl 27.65px / 3xl 33.18px / 4xl 39.81px / 5xl 47.78px / 6xl 57.33px，16px 根字号）；新增间距先登记 token，禁止 1.6em/1.7em 这类字号换算沉淀值；页头底部留白统一 `--space-2xl`，页头顶部与页头到内容的留白统一为 φ × `--space-2xl`；正文内容底部为 `--space-footer-gap` = φ × `--space-2xl`，与页脚 `margin-top` `--space-2xl` 合计页尾 φ² × `--space-2xl`。灯箱顶栏高度独立为 `--lightbox-topbar-height: 4em`，图片区/面板顶部留白引用它，不随间距标尺变化
- **字号唯一标尺**：`--ratio-modular: 1.2`（`_tokens-type.scss` / `_tokens-space.scss`）为唯一几何步进比，以 **base = 1em 为锚**——xs 1/1.2²（≈0.694）/ sm 1/1.2（≈0.833）/ base 1 / lg 1.2 / xl 1.44 / 2xl 1.728（日志 h2 与「其他分類/系列」）/ 3xl 2.0736 / 4xl 2.48832；日誌 H1–H4 映射 3xl / 2xl / xl / lg，footer 与 sm 同值；**倍率固定写在 `:root`，不开放站点配置**——hugo.toml 只暴露 `baseFontSize`，各档位随根字号等比缩放；模板/样式不再写字面量字号，展示级 3em/6em（轮播大屏标题、空状态图标、404 大字）为唯一例外
- **行高语义组**：`--leading-none`（1，数字/图标）、`--leading-tight`（1.3，紧凑卡片）、`--leading-heading`（1.5，小标题）、`--leading-body`（= `--ratio-golden` 1.618，正文）、`--leading-relaxed`（1.8，元信息/辅助文本）、`--leading-reading`（2，日誌正文与长篇阅读）；SCSS 不再写行高字面量
- **字体栈**：`--font-heading/body/footer/meta` 来自 `[params.typography]`；标题与正文栈首位是 Glyph Correction（仅 `·` `—` `•` `…` 四个纠正字形，必须排在 Amstelvar 前，后者同样覆盖这些码位），其后为 Amstelvar 可变字体（轴值按参考实现手调：正文轴写在 `_base.scss` 的 `body`，标题轴 `amstelvar-title` 混入 `%section-heading`，日誌年份轴 `amstelvar-list-year` 在 `_primitives.scss`），中文回落 I.MingCP；页脚与元信息用 LXGW WenKai TC（2026-12-03）；`--font-mono` 固定为自建字体库的 JetBrains Mono（拉丁等宽）+ LXGW WenKai TC 回落，样式表在日誌/拍攝檔案/含 `code` 页面按需加载；代码与数字/技术值（拍摄档案统计数字、日誌归档日期）使用（2026-12-09）
- **标尺自检**：间距、字号、`width/height/top/right/bottom/left` 的 `em/rem` 字面量由 `tools/style-lint/check_style.py` 拦截；断点由 `tools/style-lint/check_breakpoints.py` 校验 JS 常量、CSS 媒体查询与 `--layout-tier` 入口/出口滞回；CSS 变量由 `tools/style-lint/check_tokens.py` 校验所有 `var(--x)` 都有定义（JS/模板动态变量显式白名单）；几何配对、发丝级、媒体/数据尺寸等真例外在同一行注释写 `style-lint-ignore`，不允许无标记放行
- **正文代码与列表**：`.journal-content` 使用 `content-code` mixin——行内 `code` 为灰底/圆角的小标签（`--font-mono`，字号 `--size-sm`（0.833em，随所在文字上下文缩放）），`pre` 为灰底卡片块（内边距、横向滚动；`pre code` 去双层底）；Hugo 高亮用 Chroma class 输出，关键字/字符串/注释/数字等颜色统一引用主题 token，亮暗主题同步，不使用内联 Monokai 色；代码块带 inline 行号（muted、不可选中）；UL/OL 恢复浏览器标记，颜色与正文一致（2026-12-09）
- **组件尺寸标尺**：图标 `--icon-xs/sm/md/lg/xl` 按 `--ratio-modular: 1.2` 五档、`--icon-md: 1em` 为锚（xs 1/1.2² ≈ 0.694 / sm 1/1.2 ≈ 0.833 / md 1 / lg 1.2 / xl 1.44）；控件 `--control-sm: 2.5em`，`--control-md` = 2.5em × 1.2 = 3em；图片缩略卡与下拉/小部件统一使用 `--radius-sm`（0.25em）；`--header-height: 4.5rem` 供导航高度、页面上边距与日誌锚点滚动预留共用
- **阴影**：`--shadow-card` / `--shadow-pop` 的偏移与模糊引用 `--space-*`，透明度引用 `--alpha-4`；不再写独立像素/透明度字面量
- **CSS containment**：`.masonry-row` / `.photo-card` / `.collection-card` / 日誌正文 `figure` 使用 `contain: layout style`，隔离局部布局与样式计算；**不使用 `contain: paint` / `content-visibility`**——paint containment 会裁掉卡片悬停阴影与位移，瀑布流已有行级懒加载、日誌图片也有 lazy-load，无需再引入 content-visibility
- **黄金分割比例**：`--ratio-golden: 1.618`（`:root`）用于标题/留白的比例关系——首页 hero 副标题 = 主标题 / φ、首页区块标题 = 卡片标题 × φ、画廊页头上留白 = 下留白 × φ、瀑布流顶部留白 = 页头下留白 × φ、灯箱简行间距 = EXIF 行距 / φ、日志小标题上 = 下 × φ；**页头通用节奏**：所有 `page-header` 与日志页头的顶部留白 = 底部留白 × φ、分隔线到内容 = 底部留白 × φ（底部固定 `--space-2xl`），照片页与日志页共用同一套边距；**正文上下节奏**：内容顶部 φ × `--space-2xl` : 页尾 φ² × `--space-2xl`（内容底边距 φ × `--space-2xl` + 页脚 margin-top `--space-2xl`）≈ 1 : φ（2026-12-06）
- `transition` 不写 `all`，明确列出属性
- 重复样式合并共享选择器
- **严禁硬编码颜色值**（`#xxx`、`rgba(数字)`、`rgb(数字)`）——所有颜色必须通过 `var(--color-*)` / `var(--dark-*)` 引用
- 新增颜色先在 `_tokens-color.scss` 的 `:root` 中经 `defineColorHSL` 定义为 HSL 四元组，再在样式文件中 `var()` 引用
- 颜色值统一 `hsl()` 格式（不用 hex）；带透明度用 `hsla(var(--x-h), var(--x-s), var(--x-l), a)`

---

## 动画规范

### 缓动曲线

| 变量 | 值 | 用途 |
|---|---|---|
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | 标准缓出（transition/animation 共用） |
| `--ease-out-quint` | `cubic-bezier(0.22, 1, 0.36, 1)` | hero/panel/image 柔和入场 |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | 页面/菜单滑动 |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | 弹性缓出（轻微回弹） |
| `--ease-out-cubic` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | 图表 easeOutCubic |

### 过渡语义组

| 变量 | 值 | 用途 |
|---|---|---|
| `--transition-standard` | `var(--duration-300) var(--ease-in-out)` | 标准交互/组合过渡（颜色/边框/背景/透明度并入） |
| `--transition-micro` | `var(--duration-200) var(--ease-default)` | 微交互/按压/短淡入 |
| `--transition-layout` | `var(--duration-350) var(--ease-in-out)` | 尺寸/展开/轮播几何/FLIP（JS FLIP 350ms 对齐；页面/菜单滑动并入） |
| `--transition-lift` | `var(--duration-500) var(--ease-spring)` | hover/按压抬升 |
| `--transition-reveal` | `var(--duration-600) var(--ease-default)` | 图片/占位图/面板入场 |
| `--transition-reveal-quick` | `var(--duration-400) var(--ease-default)` | 行/小元素入场 |
| `--duration-1000` | `1.0s` | 照片 `slowFadeIn` 显形/占位退场时长 |
| `--transition-chart` | `var(--duration-400) var(--ease-out-cubic)` | 图表 |

- 保留特例：轮播标题 `1.2s`、统计/加载动画 `0.8s`、灯箱背景板 `0.75s`、瀑布流重启行淡出 `0.12s`、进度条/自动播放动态时长；不与通用组强行合并。
- JS 内联 transition（灯箱/SPA 换页/移动导航）引用同一组 token；`FLIP_DURATION` 350ms 与 `--transition-layout` 对齐。
- 时长源与曲线分离：`--duration-200/300/350/400/500/600/1000` 只表示毫秒时长；上方 transition token 只做 `duration + ease` 组合，消费方引用 transition 组；0.35s 档保留以对齐 FLIP 350ms。

### 动画原则

- **交互动画**（hover/click）用 `--transition-lift`，给即时反馈的灵动感
- **布局动画**（FLIP resize、列数切换）用标准缓出，避免弹簧回弹造成抖动
- **入场动画**（页面加载、滚动揭示）用纯 `opacity` 淡入，不碰 `transform`，防止覆盖 hover 效果
- **CSS animation 与 transition 互斥**：同一元素上 `animation` 中的属性会覆盖 `transition`，避免在需要 hover transform 的元素上用含 `transform` 的 animation
- FLIP Play 阶段显式设置 `el.style.transition` 为平滑曲线，`transitionend` 后清理，让 CSS hover 过渡恢复正常
- **瞬态溢出裁剪用窗口类**：仅动画期间存在的 transform 溢出（FLIP Invert 摆回旧位）裁剪用 JS 挂摘类（`.is-flipping` 先例：动画期间挂、收尾摘），不静态 `overflow` 裁剪——静态裁剪会切掉悬停阴影/内容
- 懒加载图片用 `filter: blur(10px)` → `blur(0)` + `opacity` 过渡实现模糊渐清；**瀑布流照片卡与日誌正文圖片例外**——底层铺服务端烘焙模糊、前端转黑白的 LQIP，主图 `is-loaded` 后播放一次 `slowFadeIn` 1.0s（linear；0→15% 浮现并收模糊、15→50% 全黑白缓升到 brightness 1.25、50→100% 缓降上色），占位层同步 1.0s 退场（不做缩放，见瀑布流 / 日誌加载策略）；**評論區（`[data-waline]`）圖片亦關閉該模糊效果**——Waline 表情圖以 `loading="lazy"` 由客戶端晚於 `lazy-load` 初始化插入、永不標記 `is-loaded`，不覆蓋會令表情面板整片模糊（`_comments.scss`）；**动画只播一次**——`animationend` 后 JS 打 `is-animated`，`.is-loaded:not(.is-animated)` 才匹配动画规则，跨档换列/筛选重启移动卡片节点时不再重播（CSS 动画在节点移出再插入时会从头开始，2026-11-14）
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

