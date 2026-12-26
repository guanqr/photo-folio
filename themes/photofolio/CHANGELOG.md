# Changelog

PhotoFolio 主题的版本更新记录。条目书写规范见工程约定的「CHANGELOG 约定」；段落分类与顺序参照 Keep a Changelog 标准（Added / Changed / Deprecated / Removed / Fixed / Security）。

## [0.28.0] — 2026-12-26

### Added
- **正文程式碼複製按鈕**：新增 `js/code-copy.js`（SPA 換頁重新初始化）為 `.journal-content pre` 包裹 `.code-block`，右上角注入「複製」按鈕（i18n `copy_code` / `code_copied`）；複製時剔除 Chroma 行號 `.ln`，成功顯示「已複製」1.6 秒；按鈕沿用畫冊直角細線樣式（`components/_code-copy.scss`），滑鼠不在代碼框時隱藏、hover／focus-within 顯示，觸屏常顯
- **友鏈頁**：新增導航欄「友鏈」入口與 `/friends/` 頁面，沿用文章頁 42em 欄寬與頁頭（標題沿用全站 `.page-title`、描述用 `.page-description`），寬屏雙欄／≤768px 單欄友鏈卡片（方形頭像、襯線站名、文楷描述、底部虛線與 hover 強調色）；`data/friends.toml` 提供友鏈資料，頭像由 `tools/friends/upload-avatars.py` 轉為保留透明底的 PNG 上傳至 OSS `images/friends/`，TOML 只存相對路徑與內容哈希 `hash`（模板經 `utils/picture.html` 輸出 64/128/192 寬 AVIF/WebP srcset 並以 `?v=` 失效快取；`imageSizes.friendAvatar` 配置），本機來源頭像目錄 `tools/friends/avatars/` 已 gitignore；正文小標題套用全站錨點、頁面開啟懸浮評論，下方附申請方式與溫馨提示；新增模板 `_default/friends.html` 與樣式 `pages/_friends.scss`
- **觀鳥記錄統計子頁**：觀鳥系列頁新增入口列（`.series-data-link`，系列 front matter `statsPage` 指向子頁，底部虛線與 hover／focus 強調色，不進導航欄）連到 `/series/birdwatching/stats/`；構建期由 `utils/birding-data.html` 依「拍攝日期 + 地點（`place`，缺失回退 `location`）+ 鳥種」唯一組合去重聚合，同一天、同一地點、同一鳥種多張照片只記 1 條記錄、照片數另計，僅收錄主體清晰可辨識的照片；僅統計原則浮窗由 `birding-rule-help.js` 控制（點擊觸發鈕開關、點擊空白或 Esc 收合並歸還焦點、opacity 淡入淡出，減弱動態直切）。雜誌式章節頁呈現：總覽（鳥種與記錄/觀鳥日/地點/照片四項等寬統計數字、統計原則收於問號浮窗、區塊無底線）、鳥種名錄（按分類排序，拉丁學名斜體襯線，目科屬分隔符不帶空格，行內常顯去重觀測記錄（寬屏兩列、窄屏單列））、觀鳥時序（年度走勢與月份分佈，年度/月份標籤 LXGW、年度右對齊，月份圖表無障礙標籤含各月記錄數、零記錄維持 muted 對比）、觀鳥地點（首見日期等寬次要色）；時序面板使用獨立 `.birding-charts` 兩列網格，不觸發拍攝檔案頁 `about-stats` JS；新增 `pages/_birding.scss`、`js/birding-rule-help.js` 與 `zh-hant.toml` 文案

### Changed
- **燈箱與網格腳本收斂共用模組**：新增 `js/lightbox-collapsible.js` 收斂觀鳥圖鑑與日誌引用的開合/焦點/錨定/補償邏輯；新增 `js/grid-tier.js` 收斂拍攝檔案統計與卡片網格的 ResizeObserver／檔位滯回觀察；抽出 `js/page-progress.js`（SPA 進度條）、`js/lightbox-drawer-scroll.js`（抽屜回滾動畫）、`js/lightbox-drawer-scrollbar.js`（窄屏自定義滾動條交互）與 `js/footprint-map-render.js`（足跡地圖 SVG 圖層構建）；`_journal.scss` 首頁日誌區塊拆為 `pages/_home-journal.scss`、`_header.scss` 主題切換拆為 `components/_theme-toggle.scss`、`_lightbox-panel.scss` 自定義滾動條拆為 `components/_lightbox-scrollbar.scss`；燈箱雙圖標切換與可折疊 slot 樣式、meta 小字、日誌主欄寬度改共用 mixin／placeholder；清理未使用的 JS 導出與過期註釋，生成腳本不再輸出前端未使用的 `COUNTRY_NAMES`
- **字重與頭像尺寸收斂 token**：`_tokens-type.scss` 新增 `--weight-regular: 400` / `--weight-semibold: 600`，全站 29 處 `font-weight` 字面量改引用 token（`@font-face` 描述符除外）；新增 `--avatar-sm: 4em` / `--avatar-lg: 6em` 取代友鏈頭像與關於頭像的尺寸字面量
- **導航欄圖標統一線稿風格**：日誌改用 `book_open`、關於改用線條版 `user_circle`、友鏈使用線條版 `link`；正文標題錨點改用獨立 `link_anchor` 圖標（恢復原填充樣式，不與友鏈導航圖標共用）；移除未使用的 `pagelines` / `archive` 圖標
- **窄屏導航開合動效與滾動收起**：`mobile-nav.js` 監聽頁面滾動，窄屏選單展開期間頁面移動即自動收起；選單面板改效仿評論抽屜——實底 `translateY(-100% ↔ 0)` 搭配 `visibility` 上下滑入／滑出，並新增 `.nav-backdrop` 遮罩淡入淡出；`.site-header::after` 固定覆蓋導航欄區域，滑動內容不越過標題／圖標區
- **程式碼區塊行高與行號間距調整**：行高改設於 `pre` 容器本身（`calc(--leading-heading × --size-sm)`，約 20px；避免 `pre` 繼承正文 2 倍行高 strut 撐高 line box），`pre code` 繼承該行高；`.chroma .ln` 行號右側間距由 `--space-sm` 放寬至 `--space-base`
- **首頁統計入口文案調整**：`hero_stat_photos` 由「作品」改為「照片」
- **觸控點擊區與選取細節**：首頁輪播 `.carousel-dot` 與觀鳥問號 `.birding-rule-trigger` 以透明 `::before` 擴充點擊區至 24px，視覺尺寸不變；補 `::selection` 淡朱砂底色與輸入框 `caret-color` 強調色；`h1`–`h4` 加 `text-wrap: balance`，日誌正文與首頁摘要加 `text-wrap: pretty`；日誌正文連結增加淡朱砂常駐下劃線並於 hover 加深
- **分類/系列卡片封面統一 3:2 比例**：`.collection-media` 固定 `aspect-ratio: 3 / 2`，封面 `object-fit: cover` 裁切，目錄與聯動卡片行列節奏更整齊
- **分類/系列目錄卡片文字與間距流體縮放**：`.card-grid` 的 `--card-title-size` / `--card-meta-size` / `--card-info-gap` / `--card-info-row-gap` 按 `min(100vw, --container-width)` 與實際列數（`.card-grid[data-cols]`，與 JS 欄數及 20px 升檔滯回同刻切換；CSS 媒體查詢僅無 JS 降級）分段線性縮放，基準為寬屏三列最大卡片寬（約 366px）的標題 19.2px / 輔助文字 11.1px / 圖文間距 16px / 項間距 12px；不使用 cqi/container queries，詩句上距 `--space-xs` 隨流體字號的 em 縮放；`--card-row-gap` 窄屏下限提高為 `--space-2xl`（約 27.65px），斜率 0.02494，寬屏上限 φ × `--space-2xl`（約 44.7px）；修正 769px 切三列後比例失衡與 501–520／769–788 字級先於欄數切換的錯位
- **頁尾留白放大**：`--space-footer-gap` 改為 φ × `--space-4xl`（約 64.4px）、頁腳 `margin-top` 改為 `--space-4xl`（約 39.8px，兩者約 φ:1），內容底部至頁腳總留白約 104.2px；頁頭頂部留白放大為 φ × `--space-4xl`（約 64.4px），與標題下 `--space-4xl` 約 φ:1；關於頁頭像區底距同步改為 `--space-4xl`
- **頁面大標題下方橫線移除並重排頁頭留白**：`.photo-page-header::after` 與 `.journal-head` 的底邊線一併取消（覆蓋歸檔/分類/系列/足跡/拍攝檔案/觀鳥記錄/日誌等所有共用頁頭）；原「頁頭 padding-bottom + 內容容器頂部 padding」兩段空白合併後改為頁頭頂部 φ × `--space-4xl`、標題下總留白 `--space-4xl`（`.masonry-container` / `.series-photos` / `.section-grid` / `.about-stats-body` / `.birding-body` / `.footprint-layout` 移除頂部留白，`.journal-head` 移除 margin-bottom）
- **首頁區塊標題移除錨點**：首頁「分類／系列／日誌」區塊標題不再顯示錨點連結圖標，`.home-section-head` 恢復純標題 + 右側英文索引；同步移除 `journal-anchor.js` 的首頁錨點左右切換邏輯（日誌/關於本站/友鏈正文小標題錨點保留）
- **燈箱固定暗色主題**：`.lightbox` 恆套用暖墨夜讀暗色令牌，不再跟隨站點明暗切換（背景、文字、邊框、控件、圖表與保育等級標籤均取暗色語義變量，`color-scheme` 同步為暗色）；暗色混入補齊派生色（`--color-accent-*`、`--color-sat-curve`、`--color-clipping`）於燈箱作用域重算，背景遮罩中心不透明度統一為暗色檔 56%，修正亮色站點下燈箱文字對比不足
- **燈箱圓形控件描邊改暖灰**：左右切換、自動播放、全屏、放大、關閉按鈕的常態圓環由 `--color-border` 改為 `--color-text-muted`，避免固定暗色主題下深色邊框疊在亮部照片上呈細黑線；懸停態維持朱砂強調色反饋
- **瀑布流改為等高兩端對齊行**：每行照片圖片等高、寬度按各自寬高比分配並鋪滿容器，行高由行寬與寬高比之和反推；基準行高按每行 3 張 3:2 橫構圖（≤500 每張獨佔一行、501–768 基準 2 張、≥769 基準 3 張），貪心拼行並在邊界比較「停在此處 / 納入下一張」取更接近參考行高者；末行不強行鋪滿，統一按基準行高 H 判定（≥2 張放大不超過 H 的 1.1 倍、單張按 H 封頂）；同檔 resize 凍結行成員與跨檔 FLIP 不變
- **照片卡片圖注精簡**：圖注保留在圖片下方，僅顯示單行標題，移除拍攝地點與日期（完整資訊仍由燈箱呈現）；圖注固定高度收緊為 `--space-base × φ`（約 26px），減少行間多餘留白
- **燈箱內部細線統一**：新增固定暖灰 `--color-lightbox-line`（39, 9%, 34%），替換燈箱內面板/EXIF 分隔線、圖表括線、自動播放進度條軌道、縮略圖邊框、載入轉圈、圖表說明氣泡邊框、日誌引用虛線與滾動條滑塊原用的暗色 `--color-border`
- **清理未引用舊模組**：刪除已不再引入的 `components/_card-glow.scss`、`js/card-glow.js`、`js/header-scroll.js`、`js/lightbox-glow.js`
- **照片卡片標題懸停強調色**：可懸停裝置上卡片標題轉為朱砂 `--color-accent`，帶 `--transition-standard` 過渡，與圖片輕微放大同步

### Removed
- **移除關於本站頁尾版權聲明**：刪除 `about.html` 的 `.about-copyright` 區塊、`_about.scss` 對應樣式與無引用的 `copyright_notice` i18n 鍵
- **移除圓角 token 與冗餘宣告**：畫冊扁平化後 `--radius-xs/sm/md/round` 全為 `0`，刪除四個 token、所有 `var(--radius-*)` 引用與普通元素上多餘的 `border-radius: 0`；僅保留原生按鈕、全局焦點輪廓與 Waline 外部樣式所需的最小 `border-radius: 0` 覆寫

### Fixed
- **友鏈頭像左側多出空白**：`.friend-card picture { display: contents }` 令 `<picture>` 內的兩個 `<source>` 成為 flex 子項，`gap` 在頭像前多出兩段間距；改回 `display: block; flex: none`，頭像貼齊卡片左緣，頭像與文字間距由 `--space-sm` 放大至 `--space-base`
- **區間標籤與圖表說明字形不一致**：焦距／光圈／快門／感光度區間標籤及燈箱影調說明中的 en dash（U+2013）改為 ASCII hyphen `-`，與數字及單位同用 LXGW 的 ASCII 子集字形，避免跨平台字形回退或風格不一
- **首頁輪播進度條 iOS Safari 顯示異常**：`.carousel-dot` 補 `appearance: none` / `-webkit-appearance: none` 與 flex 對齊，清除原生按鈕外觀干擾；`.carousel-dot-fill` 改以 `transform: scaleX(0→1)` 填充取代 `width` 動畫，避免 iOS Safari 小高度元素合成分層與卡頓；`resetProgress` 改讀 `activeFill` 自身強制回流以可靠重啟動畫
- **足跡地圖懸停區塊色偏修正**：亮暗主題的 `--color-map-region-hover` 改為與區塊填充同源的中性疊加——亮色 16% 黑填充配 12% 黑懸停（約 `#dad8d2`，較填充 `#d0cec9` 略亮），暗色 19% 白填充配 26% 白懸停（約 `#615e59`，較填充 `#524f4a` 略亮）；移除原高飽和暖色定義，避免亮暗下偏黃，亦不沿用與地圖底同色的 `--color-bg-card`（會呈挖空發黑），明暗層次關係對稱
- **頁面標題層級修正**：分類/系列目錄卡片、拍攝檔案統計面板與頁面級空狀態改輸出 `h2`（首頁/詳情頁區塊內卡片仍為 `h3`），消除獨立頁 `h1` 直跳 `h3`；`categories-cards.html` / `series-cards.html` / `empty-state.html` 增加 `headingLevel` 參數

## [0.27.0] — 2026-12-19

### Added
- **首頁區塊標題錨點**：首頁「照片分類／系列組照／日誌」區塊標題左側新增錨點連結（沿用日誌正文錨點樣式與 hover/focus 淡入，窄屏或左側空間不足時自動切到標題右側）；點擊平滑滾動到對應區塊並更新 hash（系列區塊新增 `id="series-grid"`）
- **Waline 懸浮評論面板**：在具體分類頁、具體系列頁、日誌文章頁、關於本站頁、具體地區頁（足跡詳情）、全部照片頁與拍攝檔案頁渲染懸浮評論按鈕（足跡總地圖頁不渲染）（與返回頂部同款圓形、位於其上方），點擊打開右側抽屜面板（首次打開才動態加載 Waline CSS/JS（載入中顯示與燈箱/足跡地圖同款轉圈動畫 + 文案，失敗時隱藏轉圈顯示錯誤文案），`path` 取當前 `location.pathname`；Esc/遮罩/關閉按鈕關閉、鎖定背景滾動與焦點管理；SPA 換頁銷毀重建）；配置沿用博客項目 `[params.waline]`（`https://waline.guanqr.com/`、`zh-TW`、微博/Bilibili emoji、`latest` 排序、`nick/mail/link`、必填 `nick/mail`、`login enabled`、`pageSize 10` 等），Waline 變量映射站點 token 並隨 `html[data-theme="dark"]` 切換（含 `--waline-color`/字號/各底色/邊框/禁用色等完整變量）；面板正文與輸入框/按鈕/下拉統一繼承站點正文字體、代碼用等寬字體，面板/按鈕/表情彈層圓角收斂至 `--radius-sm`、面板去掉外邊距；評論區圖片關閉站點 `img[loading="lazy"]` 模糊漸清（修復打開表情面板時整片模糊）；面板/遮罩 `z-index` 低於燈箱（`--z-comments: 1010` < `--z-lightbox: 9999`），不遮擋燈箱
- **日誌正文照片連結懸停預覽**：正文普通連結指向站內照片（`[文字](/images/photos/照片.jpg)`，或同一 `imageCDN` 完整 URL）由新 `render-link` 鉤子改寫為 `/archives/?p=<slug>` 燈箱深鏈並帶預覽數據；`photo-link-preview.js` + `_photo-link-preview.scss` 在懸停/聚焦時顯示小型浮窗預覽（`imageSizes.gallery` 縮圖、首次懸停才加載、視口邊緣鉗制、不攔截點擊），點擊經 SPA 進入歸檔頁並由 `?p=` 深鏈打開該照片燈箱（支援前後切換）；只有命中照片數據且屬 journal 分區的連結改寫，其餘連結保持原樣；指向照片的連結同樣計入燈箱「日誌引用」反查
- **日誌正文圖片接入燈箱**：匹配照片數據的站內日誌圖片加 `data-lightbox-photo`，燈箱集合允許懶加載 `data-src` 圖片進入，支援點擊 / 鍵盤打開與篇內前後切換；外部圖片保持普通 `<img>`
- **日誌燈箱關閉回位**：逆向 FLIP 的目標查找同時識別 `.photo-card` 與 `[data-lightbox-photo]`，日誌圖片關閉時同樣縮回原圖位置
- **LCP 首圖加載提速**：`<picture>` 首圖的 srcset 最小候選回到既有寬度（歸檔 800 / 分類 1000 / 日誌 1344），首圖 eager，`img` 回退改 AVIF 與 source 同 URL，避免新寬度冷處理與 WebP/AVIF 重複請求
- **冷緩存瀑布流初始化提速**：歸檔/分類/系列/足跡頁在 `<head>` 預加載 `list` 入口 bundle（與 `#js-entry-urls` 共用 `entry-bundle.html` 緩存結果），不再等核心 bundle 執行後才動態下載，慢網下不易先觸發 4s 兜底

### Changed
- **展覽畫冊視覺重構**：整體改為靜態藝術展覽畫冊／現代雜誌方向——默認主題改為暖米白紙面 + 墨色 + 朱砂單一強調色（暗色改為暖墨夜讀；不再監聽系統明暗偏好），全面扁平化（大面積元素圓角歸零、取消陰影/浮起/光暈邊框與毛玻璃；評論/返回頂部等圓形小控件保留圓形，明暗切換改無外框圖標）；刊頭改紙面實底髮絲線、頁腳沿用原有居中版權行（僅紙面扁平化）；導航重排字號層級（主導航大於下拉二級）；左側站名標題 `--size-3xl` 加粗至 600（取消字間距）；頁面與區塊主標題字重提升至 600（含日誌頁「日誌」標題與每篇文章總標題；內容卡片標題、照片圖注標題、日誌目錄文章列表標題維持 400）、卡片張數與頁頭計數改等寬字體；首頁封面改雙欄畫冊佈局（左側粗體主副標題與四項可點擊統計連結——作品/分類/系列/日誌直達對應目錄，右側 3:2 輪播圖版 `cover` 統一裁切、移除 Ken Burns/題記與按鈕；主標題加大至展示級（寬屏 `size-4xl × φ`，維持常規 400 字重不加粗）、副標題縮小為正文級（寬屏 `--size-lg`）拉開強對比）；頁面標題統一居中（不加編號與英文索引）；首頁區塊標題僅保留右側靠邊等寬大寫英文索引，移除序號並把「查看全部」移到卡片下方右對齊；所有標題字距收緊（首頁區塊/頁面/日誌標題 0.01–0.02em）；首頁封面統計數字上方與首頁「照片分類/系列組照/日誌」區塊標題上方加細橫線（參考 preview section-head 頂線），分類/系列卡片標題改 600 粗體；字距全面改用 `--tracking-*` 比例 token（0.01em 錨按 1.2 幾何級數）、窄屏主/二級導航與寬屏同字號、照片列表頁頭計數改為「共 N 張照片」並保持居中顯示在頁面標題與描述下方、目錄卡片計數改為「N 張」；瀑布流照片圖注改為左側標題、右側拍攝省份與日期（`location · YYYY.MM.DD`，兩側字號統一 `--size-xs` 約 11.111px、省份 `--font-meta`、日期 `--font-mono`、淡墨小字，單行固定高度）；圖片載入動效統一：日誌正文圖片（含關於頁）與瀑布流照片卡同策略——LQIP 不再轉黑白、主圖統一 0.6s 去飽和收模糊 slowFadeIn；細節統一：日誌年份生肖圖標改朱砂強調色、文章日期改等寬小字；頁頭描述與計數行補微間距；頁腳版權行微調字距；評論面板與照片連結預覽陰影明確設為 none；詳情頁底部「其他」區塊改與首頁完全同款（同標題/英文索引/卡片/下方查看全部，移除頂部分隔線），並恢復日誌年份右側生肖圖標；首頁與詳情頁底部分類/系列區塊標題上下間距改為上寬下窄（上 φ × --space-2xl、下 --space-2xl）；首頁封面窄屏改為輪播圖在上、題記統計在下（寬屏維持左文右圖）；燈箱圖片遮罩背景：當前作品縮略圖滿屏模糊鋪底，主題底色徑向遮罩固定以窗口中心透出模糊照片色（`--lightbox-veil` 淺色 68% / 深色 56%，外緣 78% 回歸紙面/暖墨背景）；照片紋理避免純色漸變在 8-bit 下的色階分層，觀鳥保育等級色改隨明暗主題切換（淺色主題加深）、EXIF/元信息圖標改淡墨色不再喧賓奪主、節氣文字上移微調與日期光學居中；燈箱版面層級拉開：標題→標籤→EXIF 間距加大（12/16/16px）、EXIF 與影調/色卡/飽和度/色相/觀鳥/日誌引用等分析模組間距提升至 `--space-2xl`（約 27.6px）、模組內原行距保持不變（僅拉開模組間距）；節氣標識去掉描邊框（直角邊框與篆書氣質不搭），字號與日期一致並改用主題朱砂強調色；燈箱內部改為畫冊方向並跟隨明暗主題：移除圖片外溢輝光，背景/文字/邊框/控件/圖表改繼承站點紙面與暖墨語義變量（不再固定暗色；新增主題化明度曲線色 `--color-lum-curve`），頂欄計數與 EXIF 保持站點文楷（--font-meta，與地點/日期中文筆畫粗細一致，不用等寬字體混排）、控件改透明髮絲圓框、圖表說明氣泡取消毛玻璃/投影、縮略圖條改直角無外框輝光；關於本站頭像改用透明底 SVG 圖案並以 CSS mask 著色（`background-color: var(--color-text)`，圖案隨明暗主題切換墨色/淺色，移除白底、外框與舊濾鏡；新增 `icons/avatar.svg` 供 `author.avatar` 使用，`favicon.svg` 保持不變）；首頁系列組照下新增「日誌」區塊：桌面雙欄等分 5fr/5fr、欄距 φ² × `--space-2xl` × `--ratio-modular`（約 86.9px；窄屏上下堆疊行距 φ × `--space-2xl`），左欄顯示 `[params].homeJournalFeatured` 指定文章的標題（左，字號 `calc(--size-base × φ)` 約 25.9px）與 `YYYY.MM.DD` 日期（右，`--size-xs`）、截斷 220 字純文本摘要（`--size-sm`、行高 `--leading-reading`、首字下沉朱砂 3em）與「閱讀全文」連結（保持 `--size-sm`；未設定時回退最新一篇），右欄顯示最新五篇日誌（自動排除左欄該篇避免重複），直接復用 `/journal/` 歸檔列表樣式與順序（標題在左、`--size-base` 16px，帶年份的 `YYYY.MM.DD` 等寬日期在右 `--size-xs`，行內上下留白對稱（16px / 14px 視覺等距）、首行與左欄標題頂部齊平、虛線分隔、hover 朱砂；左欄「閱讀全文」底端與右欄最後一篇對齊並以最小高度保留五篇空間（不足五篇亦同），右下角「查看全部」（保持 `--size-sm`）指向 `/journal/`；首頁封面頂部留白增至頁頭 + φ² × --space-2xl、底部不再額外留白，靠區塊標題上留白承接，使輪播上下到「照片分類」的空白約 φ : 1；首頁區塊間隔改只用下一區塊標題上留白（φ × --space-2xl），移除上一區塊 padding-bottom 疊加（僅最後區塊保留頁尾留白），「照片分類」與「系列組照」之間的空白不再過大；恢復流體網格間距 `--grid-gap`（窄屏 8px 小於頁邊距、隨視口寬流體增至 ~27.65px），目錄卡片與瀑布流照片卡同源；目錄卡片行距改用獨立流體 `--card-row-gap`（窄屏約 23px → 寬屏 φ × `--space-2xl` 約 44.7px），兩列區間標題字號與圖文間距同步流體收縮（16px → 19.2px / 12px → 16px），寬屏維持原值，瀑布流 resize 清 gap 快取即時重排；首頁輪播圖下新增與瀑布流同款的小字圖注（左側襯線標題可省略截斷；右側拍攝地點 `--font-meta` 與 `YYYY.MM.DD` 日期 `--font-mono`，同為 `--size-xs` 淡墨小字、單行隨輪播切換，移除 EXIF）；分類/系列卡改上圖下文（封面下標題/張數/詩句、無分隔線）並採用雜誌式大留白（欄距 φ × --space-lg、行距 φ × --space-3xl）；照片卡改為圖版式——圖片下方僅常顯左對齊襯線標題，瀑布流改固定欄等寬自然高度網格（每行固定 3 欄、所有照片寬度相同、高度按自身比例不裁切、同行頂部對齊且列與列水平對齊不交錯、短圖下方留紙面白邊、間距與圖注高度按 `calc(--space-lg × φ)` 黃金比節奏，引擎行高計入圖注固定高度並同步視口/補行/FLIP；分類/系列卡片改自然比例；封面主標題加大至展示級（寬屏 `size-4xl × φ`，維持常規 400 字重不加粗）、副標題縮小為正文級（寬屏 `--size-lg`）拉開強對比、頁頭/日誌頁頭/封面題記上留白維持 φ 倍黃金比）、篩選欄改左對齊雜誌文字索引（去掉多層橫線，維度各佔一列左對齊、激活項朱砂文字 + 圓點標記）、日誌頁頭維持居中並移除歸檔列表行首圓點（虛線分隔與年份生肖保留）；JetBrains Mono 改全站異步加載（圖注 EXIF/篩選標籤/編號日期通用）；PWA manifest 色彩同步紙面
- **RSS 同批照片合併更新**：訂閱源（`/index.xml`）同一 `published` 時間戳的多張照片合併為一條 item——標題「新增 N 張照片」、連結指向 `/archives/`、`guid` 為 `batch-<published Unix>`；描述逐張列出標題／地點·日期／拍攝參數／來源深鏈（各佔一行、照片間空行）；單張與缺 `published` 舊條目保持單張格式（`guid` 用 `src`），單張描述同樣改為地點日期、拍攝參數、來源各佔一行；`feedCount` 改按更新條數計（照片同批算一條）
- **日誌首字下沉可按文章關閉**：文章 front matter 新增可選 `dropCap = false`（預設開啟，未設定或 `true` 保持）——`journal/single.html` 據此給 `.journal-page` 加 `has-drop-cap` class，首字下沉樣式選擇器收窄為 `.journal-page.has-drop-cap`；關於本站等其他頁面不受影響
- **日誌歸檔列表懸停變色放慢**：日誌目錄列表行 hover 的標題/分隔線/圓點變色與分類/系列頁「查看全部」統一同步為 `--duration-500` + `--ease-in-out`（0.5s），兩處速度一致
- **分類/系列詳情頁「其他」卡片限制一行**：頁底「其他分類/其他系列」卡片沿用首頁顯示上限（依列數 3/4/3，超出由 CSS 隱藏、`data-cols` 跟隨列數），標題行右側新增「查看全部」入口跳 `/categories/`、`/series/` 目錄頁；選擇器由 `.home-section` 擴展為 `:is(.home-section, .related-cards)`
- **觀鳥圖鑑分類調整**：種的拉丁學名改置於物種標題正下方（斜體小字），目/科/屬分類列表移除與標題重複的「種」行，且目/科/屬的拉丁學名同樣以斜體（`<em>`）呈現；標題優先 `display_name`、缺省 `name` 的規則不變
- **日誌正文首字下沉**：日誌詳情頁首段首字（`::first-letter`）對齊博客項目 memoree 實現——字號 3em、行高 `calc(--leading-reading × --space-base / 3)`、`margin-top/right: --space-base / 3`，浮動盒佔兩行正文高度；僅 `journal-page` 生效，關於本站與其他頁面不受影響
- **程式碼高亮改走主題色與行號**：Hugo 高亮由內聯 Monokai 改為 class 輸出，`content-code` 以現有 token 定義關鍵字/字串/註釋/數字等顏色；亮暗主題同步，不再出現與站點無關的深底彩字；代碼塊增加 inline 行號（muted、不可選中）
- **數字與技術值改用等寬字體**：拍攝檔案統計數字、日誌歸檔日期、圖注 EXIF、篩選索引標籤改用 JetBrains Mono；中文標籤與正文保持原字體；字體樣式表於 `head.html` 全站以 `media=print onload` 異步加載
- **拍攝檔案移入相簿導航**：由「關於」二級移至「相簿」二級，排在「全部照片」之後；「關於」取消二級、改為指向 `/about/` 的單層入口，頁面 URL `/exif/` 不變
- **色卡改用 OKLab 感知聚类**：原 sRGB 欧氏距离 k-means 改为 OKLab 空间聚类，种子取确定性加权最远点，避免选到离群色；不足 6 色时在主色簇内按真实成员拆分补足，不再向纯黑/纯白混合生成照片中没有的颜色；算法版本升至 v7，全部 `static/analysis` 预计算结果重算
- **命名整理（第一批）**：`%pill` → `%chip`；灯箱 `tag` → `chip`（含 `tagsEl`/`pills`/`.lightbox-tag*` 与模板 ID）；`closeLightbox` → `requestLightboxClose`；`sg-core/sg-ray` → `theme-icon-core/ray`；`fm-*` → `footprint-*`；`--header-h` 等 `-h/-w` 尺寸 token 展开为 `-height/-width`；`createPanelCenterComp`、`initLightboxAnalysisControl`、`getGridGen`、`targetHForWidth` 等缩写展开
- **命名整理（第二批）**：`.grid` → `.card-grid`；`.category-card` 家族 → `.collection-card` / `collection-media/info/title/count/arrow`；`page-others` → `related-cards`；共用页头 `.gallery-page/-header` → `.photo-page/-header`；归档筛选 `.gallery-filters`/`gallery-filter-empty` → `.archive-filters`/`archive-filter-empty`；`.lightbox-content/-main` → `.lightbox-body/-stage`；`.lightbox-img-area` → `.lightbox-media`、`.lightbox-panel-details` → `.lightbox-panel-scroll`；`.photo-wrapper` → `.photo-trigger`；`.section-list-grid` → `.section-grid`
- **命名整理（第三批）**：字号 `--size-*` 收敛为 `base/xs/sm/lg/xl/2xl/3xl/4xl`；间距 `--space-*` 收敛为 `2xs/xs/sm/base/lg/…/6xl`；圆角收敛为 `xs/sm/md/lg/round`；过渡拆分纯时长 `--duration-200/300/350/400/500/600/1000` 与 `--ease-*`，组合为 `--transition-standard/micro/lift/layout/reveal/reveal-quick/chart`；透明度改为 `--alpha-1…6`；颜色改为 `tonal/saturation/clipping/header-*` 语义；z-index 提升 skip-link 至最高层；`__MimoEntries`/`mimo.*`/SW 缓存统一为 `pf` 命名空间（清理兼容旧 `mimo-` 缓存）；`category-reveal.js` → `collection-reveal.js`、`gallery-filter.js/-params.js` → `archive-filter.js/-params.js`，`initGalleryFilter` → `initArchiveFilter`；`_categories.scss` / `_gallery.scss` / `lightbox-panel-comp.js` / `lightbox-analysis-control.js` 同步改为语义文件名；归档筛选样式拆出 `_archive-filters.scss`；`cards-flip.js` → `collection-grid-flip.js`，`initCardsFlip` → `initCollectionGridFlip`
- **新增 CSS 變量自檢**：`tools/style-lint/check_tokens.py` 校驗 SCSS / JS / 模板所有 `var(--x)` 均有定義（動態變量白名單），CI 在構建前運行
- **設計令牌按域拆分**：`_base.scss` 的 `:root` 拆分為 `_tokens-color` / `_tokens-space` / `_tokens-type` / `_tokens-motion` / `_tokens-layout` 五個 mixin 文件，仍由 `_base.scss` 單點 include；`defineColorHSL` 移入 `_primitives`

### Removed
- **系列詳情正文描述移除**：`series/single` 不再渲染 `.Content` 正文欄，刪除 `.series-story` / `.story-text-col` 樣式；頁頭之後直接是全寬瀑布流

### Fixed
- **照片連結懸停預覽被頂部導航遮擋**：`photo-link-preview.js` 定位時把安全上邊界由視口頂部 8px 改為固定導航欄底邊 + 8px；鏈接靠近頁面頂部時浮窗自動翻到連結下方，視口底部鉗制也不再進入導航欄區域
- **評論面板首幀樣式散亂**：`comments.js` 的 `ensureWalineCss()` 改為返回 Promise 並等待樣式表 `load` 後才動態 import Waline JS 與初始化內容，避免 CSS 晚於內容到達時的首幀默認樣式佈局；CSS 載入失敗時清除緩存並移除 link，下次打開可重試，同時顯示載入失敗提示
- **燈箱日期改點分格式**：燈箱照片日期、「日誌引用」列表日期與日誌文章頁元信息日期由「YYYY年MM月DD日」改為 `YYYY.MM.DD`（零填充，日誌沿用 `date_format_lightbox` 格式串）；卡片懸停保持原格式
- **正文標題上下留白按黃金比**：h2 下留白 `--space-base`（h2 字號下 27.6px）、上留白 `calc(--space-base × φ)`（44.7px）；h3/h4 下留白 `--space-sm`、上留白 `calc(--space-sm × φ)`；日誌/關於共用 `content-heading-spacing` mixin
- **CSS 變量自檢修正模板內聯定義**：`DEF_INLINE_RE` 補捕獲組，模板內聯 `--var:` 定義能正確登記，`--font-mono` 等不再被誤報未定義
- **標題錨點按幾何切換左右**：日誌/關於 h2–h4 錨點在實際左緣貼到導航左緣時才移到右側（JS 量測文字欄與導航左緣；無 JS 時以 ≤768px 降級）
- **正文程式碼與清單樣式補齊**：日誌/關於共用 `code` 標籤（灰底、圓角，文字與正文同色，字體為自建字體庫的 JetBrains Mono（全站異步加載；中文回落 LXGW WenKai TC），字號 `--size-sm`（0.833em，隨所在文字上下文縮放））與 `pre` 灰底卡片塊（內邊距、橫向滾動，`pre code` 去雙層底）；UL/OL 恢復瀏覽器標記，顏色與正文一致
- **拍攝檔案卡片換列改瞬時切換**：不做 width/height 過渡、transform/scale 或淡入淡出；文字按最終佈局重排，不變形、不重疊、無回彈；保留 2/1 列與 1em 間距
- **分類/系列卡片斷點與瀑布流同步**：列數改為 1/2/3/3——≤500 單列、501–768 兩列、≥769 三列；首頁預覽三列區間顯示 3 張、兩列區間顯示 4 張、單列區間顯示 3 張；欄距與瀑布流共用流體 `--grid-gap`，行距用流體 `--card-row-gap`，兩列區間標題字號與圖文間距按 `--card-title-size` / `--card-info-gap` 收縮（768px 恢復寬屏值）
- **首屏 LCP 圖片改用 `<picture>` + srcset**：`/categories/`、`/series/` 首張卡片、首頁輪播首圖、日誌正文首圖與 `/archives/` 首張瀑布流照片輸出 AVIF / WebP 兩套 `srcset`（首卡與首圖高優先級；首圖補 `src` 讓預加載掃描器提前發現），其餘圖片保持原有 `data-src` 懶加載；`hero-preload` 同步加 `type="image/avif"`
- **手機燈箱首開預啟動**：`lightbox-boot.js` 增加 `pointerdown` 預啟動（觸屏/觸控筆），在首次點按前開始拉取燈箱骨架、樣式與入口，降低手機端開燈箱的 INP；滑鼠仍走 `pointerover`

## [0.26.0] — 2026-12-07

### Added
- **拍攝日誌**：新增 `/journal/` 欄目——列表頁為按年份分組的歸檔列表（標題「日誌」，行首小圓點 + 標題 + 右側 MM.DD 日期（零填充、等寬右對齊），虛線分隔，懸停時圓點、分隔線與標題文字轉強調色；年份標題帶生肖、直接顯示），頂欄「日誌」直接進入；文章頁為 42em 居中單欄閱讀（標題/日期/分隔線居中在頁外、正文無卡片），無目錄/側欄/標籤；文章可選 `series`/`photos`/`tags` front matter 不再參與頁面渲染；詳情頁保留標題階梯（H1 2em / h2 1.8em / h3 1.6em / h4 1.4em）、霞鶩文楷引用、圖注/渲染鉤子；不再有標籤頁/總覽/歸檔子頁，舊 `/journal/archives/` 不保留（本站不做重定向）
- **照片 ↔ 日誌互鏈**：燈箱資訊欄末尾新增「日誌引用」折疊區——只看日誌正文圖片：`src` 文件名與本站照片數據比對命中後按照片 slug 建表（不需要 front matter `photos`；`series` 不參與）；同一張照片可被多篇日誌引用，同一篇日誌內重複引用只列一次；展開後顯示同名小標題，按日期倒序列出全部文章（小圓點 + 標題 + 日期，整行可點跳轉）；反查表構建期生成、隨燈箱殼注入，切圖時即時更新，無引用時整塊隱藏。日誌頁仍直接展示所引用照片
- **關於頁拆分**：`/about/` 改為「關於本站」——頭像/名字/簡介居中，正文 42em 與日誌同寬，直接渲染 Markdown 內容；新增 `/exif/`「拍攝檔案」——共享 `page-header` 居中標題 + 原統計面板（舊 `/about/stats/` 不保留）；「關於」導航改為二級（拍攝檔案 / 關於本站）；移除統計頁自帶的 `about-stats-title`、`about_stats_title` i18n 與舊頭部 FLIP 死代碼（`about-stats.js` 僅保留統計換列 FLIP）

- **日誌上一篇/下一篇**：文章底部新增導航，按 `/journal/` 列表的日期倒序（上=較新、下=較舊），標題 + 方向文字標籤；首篇/末篇自動隱藏對應項
### Changed
- **窄屏日誌標題錨點改為 hover 顯隱**：≤1000px 不再常顯，與寬屏一致由標題/錨點 hover 或聚焦淡入；窄屏錨點疊在標題右內邊距上，抬升至標題之上，避免 h2 蓋住導致無法 hover/點擊；僅 `hover: none` 的觸屏設備保持常顯，避免無 hover 時不可達
- **日誌正文圖片照片化加載**：正文圖片可直接寫照片數據同款的 `/images/...` 路徑（同一 `imageCDN` 的完整 URL 一併歸一化，外部 URL 原樣輸出），構建期按檔名匹配照片數據，經 `imageCDN` 管道縮放為 `imageSizes.journal`（1344）AVIF + `?v=` 內容哈希；渲染 64px 模糊 LQIP 占位、`width/height` 預留比例、`data-src` 懒加载与 `slowFadeIn` 顯形，與照片卡一致；照片檔名索引收斂為共享 `utils/photo-index.html`（燈箱日誌引用與正文圖片解析共用）
- **日誌上下篇窄屏分居兩側**：窄屏不再併為單列、下一篇不再左對齊；上一篇/下一篇始終分居左右，只有一側有相鄰文章時空占位仍占住另一側列位；長標題自然換行（含無空格長串），不撐出半欄
- **窄屏導航二級選單互斥**：手風琴展開一個子選單時自動收起其他已展開項（點擊與鍵盤 Enter/Space 同一管線）
- **導航「關於」父項圖標**：由 `user` 改為新增的 `book_open` 圖標，與子項「關於本站」的 `user` 區分
- **首頁文案改名**：「查看全部作品」改為「查看全部照片」，「關於我」改為「關於本站」；首頁分類/系列區塊標題同步為「照片分類 / 系列組照」；右側「查看全部照片分類/系列」鏈接收為「查看全部」
- **照片數量措辭**：`photo_count` / `total_photos` 由「N 張作品 / 共 N 張作品」改為「N 張照片 / 共 N 張照片」；分類/系列卡片、頁頭統計與足跡地圖提示同步
- **相簿子導航與頁面標題改名**：「分類 / 系列 / 歸檔」改為「照片分類 / 系列組照 / 全部照片」，導航與三個目錄頁標題同步
- **拍攝檔案導航圖標右側描邊裁切**：攝影機圖標的路徑貼著 24×24 視口右緣，SVG 默認 `overflow: hidden` 裁掉半個描邊；`.nav-dropdown .nav-icon svg` 改為 `overflow: visible`
- **關於本站正文套用日誌渲染**：`render-heading` / `render-image` 從 `layouts/journal/_markup` 移到 `layouts/_default/_markup`；`.journal-content` 的 h2 現在與日誌一致顯示錨點圖標（`journal-anchor`），圖片同樣渲染 figure/圖注；標題錨點與圖注不再限於 journal 分區
- **關於本站頭像窄屏不再縮小**：移除移動端 `.about-avatar` 5em 覆蓋與已廢棄的 `.about-header` 媒體規則，所有寬度保持 6em
- **關於本站頁移除大標題**：頁面不再顯示「關於本站」頁頭，直接從居中的頭像/作者名開始；作者名改為 `h1`（2em），正文由 `## 關於我` / `## 關於本站` 兩個 `h2`（1.8em）組織
- **「關於」下拉面板貼邊溢出**：導航最後一項的下拉面板改為右對齊（`li:last-child .nav-dropdown { left: auto; right: 0 }`），窄桌面視窗導航貼近右緣時不再超出視口
- **足跡頁標題與計數收口**：頁面標題由「攝影足跡」收為「足跡」；已點亮區域數從地圖下方圖例移到頁頭計數行，沿用 `.page-count` 小字/弱化色，與照片頁/日誌頁統計一致；移除 `.footprint-map-legend` 與圖例圓點
- **日誌列表日期改 MM.DD**：`date_format_month_day` 由「{{ .Month }}月{{ .Day }}日」改為 `MM.DD`（月/日零填充），配合 `tabular-nums` 與右對齊讓日期欄縱向對齊；`datetime` 仍保留 ISO 日期
- **日誌正文列表恢復默認標記**：全站 `ul` 的 `list-style: none` 讓正文 UL/OL 的圓點與序號消失；`.journal-content ul, ol` 改為 `list-style: revert`（UL 圓點、OL 數字，嵌套自動 circle/square 與 lower-alpha），`padding-left` 2em 為標記留位
- **日誌正文兩端對齊**：正文 `p` / `ul` / `ol` / `blockquote` 加 `text-align: justify` + `text-justify: distribute`，非末行按字距均分至欄寬；末行保持自然收尾
- **日誌圖注字體收口**：`figcaption` 由硬編碼 `"LXGW WenKai TC", var(--font-body)` 改為 `var(--font-meta)`（Glyph Correction 在前、霞鶩文楷其後），圖註前綴符號（`·` / `※` 等）不再走回落字體
- **日誌年份標題取消滾動入場**：`.journal-year` 去掉 `%reveal-entry` 與透明度/位移過渡，年份標題頁面加載即顯示，不再單獨播放淡入動畫；分類/系列卡片的滾動揭示不受影響
- **瀑布流容器改 `overflow-x: clip`**：`.masonry-container` 原 `overflow-x: hidden` 会让 `overflow-y` 退化为 `auto`，虚拟网格高度的像素取整余量在容器内部生成纵向滚动条，滚动条出现/消失又改变网格宽度，造成瀑布流抖动；改用 `clip` 后容器不再成为滚动容器，横向仍裁切、纵向可见
- **正文頁尾留白放大為 φ² × --space-xxl**：`--space-footer-gap` 改為 φ × `--space-xxl`，與頁腳 `margin-top` `--space-xxl` 合計頁尾 φ² × `--space-xxl`；正文頂部/頁頭留白為 φ × `--space-xxl`，形成頁尾比頁首更大的 **1 : φ** 節奏；文章頁底邊距同步從「頁腳間距 × φ」改回統一 token，避免頁尾再放大一級
- **照片頁頁頭標題居中與內容寬橫線**：`.gallery-header` 的標題/描述/計數居中；標題字號/字重收緊為與日誌頁一致（`--size-heading-secondary` / 600）；底邊線由整頁寬收回到容器內容寬（74.088em 外寬 - 左右各 1em ≈72.088em），與日誌頁「標題居中、線隨內容寬」統一；歸檔/分類/系列/足跡等共享 `page-header` 的頁面同時生效，篩選欄仍左對齊
- **照片頁二級標題對齊日誌 H2**：`page-others-title`（「其他分類/系列」）由 `--size-heading-secondary` 收為 `--size-heading-sub`（1.728em），與日誌頁 H2 同檔；頁 H1 保持 secondary（2.0736em）
- **頁頭縱向節奏統一（黃金比）**：照片頁與日誌頁頁頭共用同一節奏——頂部留白 = 底部留白 × φ、分隔線到內容 = 底部留白 × φ，底部固定 `--space-xxl`（頂部/內容 = φ × `--space-xxl`）；日誌 `journal-layout` 頂部、`journal-head` 底部/下邊距同步，分類/系列/足跡/歸檔與日誌列表的內容頂部留白一併統一，照片頁與日誌頁標題頂部位置對齊
- **頁頭描述/計數行樣式統一**：分類/系列詳情頁詩句（`.page-description`）與照片頁「共 N 張照片」、日誌「共 N 篇日誌」（`page-count`）統一為 LXGW（`--font-meta`）+ `--size-small` + `--color-text-muted` 小字/弱化色；照片頁、日誌頁與詩句規格一致
- **引入 Amstelvar 可變字體**：標題與正文的字體棧首位保留 Glyph Correction（僅 `·` `—` `•` `…` 糾正字形，必須排在 Amstelvar 前，後者同樣覆蓋這些碼位），其後為自建字體庫的 Amstelvar（可變字體，拉丁字母/數字），中文回落 I.MingCP；軸值對齊參考實現手調——正文 `wdth 100 / opsz 40 / XOPQ 145 / YTLC 480 / YTUC 710 / YTAS 726 / YTFI 720`（`_base.scss`），標題 `wght 550 / opsz 30`（`amstelvar-title` 混入 `%section-heading`）與日誌年份 `wdth 100 / opsz 20`（`_primitives.scss` 的 mixin）；頁腳與元信息仍用霞鶩文楷（2026-12-03）
- **排版比例統一黃金分割**：新增 `--ratio-golden: 1.618`；首頁 hero 副標題 = 主標題 / φ、首頁區塊標題 = 卡片標題 × φ、畫廊頁頭上留白 = 下留白 × φ、瀑布流頂部留白 = 頁頭下留白 × φ、燈箱簡行間距 = EXIF 行距 / φ
- **圖標數據更新**：calendar 換為帶六個日期點的日曆圖標；新增 link 圖標（`data/svg.toml`）
- **提示框圓角收窄**：燈箱分析失敗/觀鳥圖鑑缺少資料提示框的圓角由卡片檔 12px 收窄為 8px（`--radius-sm`）
- **站內容器寬度收窄**：`.container` 由 87.5em 收窄至由日誌閱讀欄推導的 `--container-width`（≈74.088em）；導航/頁腳/首頁/相冊/分類/系列/關於/足跡與日誌外緣統一對齊
- **浮動按鈕偏移統一**：取消返回頂部在 ≤768px 的 20px 偏移覆蓋，全寬度統一為 26.667px，跨越斷點不再位移
- **浮動按鈕 hover 統一**：返回頂部取消強調色填充，改為僅圖標轉強調色；基礎圖標同為次要色
- **訂閱源合併日誌**：`/index.xml` 在原有照片條目外加入日誌條目，照片與日誌各自取最近 `feedCount` 條（各 20）後按發布時間倒序合併輸出；日誌輸出日期、純文本摘要與「閱讀全文」原文鏈接（正文圖片為 `data-src` 懶加載、閱讀器不顯示，故不輸出全文）
- **燈箱展示源管理拆分**：`lightbox-switch.js` 的窄屏降檔、斷點升級（只升不降）與 AVIF 兜底回退遷移到獨立 `lightbox-display-src.js`；與切圖共享 lifecycle，行為不變
- **燈箱縮放模組改名**：`lightbox-zoom.js` → `lightbox-open-zoom.js`，`initLightboxOpenZoom` 與 `openZoom` / `openZoomPending` / `openZoomFrom` 同步重命名；與 `lightbox-magnify.js`（主圖放大）語義消歧，行為不變
- **燈箱動效偏好讀取統一**：移除 `lightbox.js` 向各模組注入的 `reducedMotion` 參數鏈；switch / open-zoom / magnify / backdrop / glow / analysis-control / analysis-help 改為模組內直接 import `utils.prefersReducedMotion()`（會話快取），行為不變
- **燈箱關閉橋改 CustomEvent**：`lightbox-bridge.js` 不再註冊 `window.__MimoLightboxClose` 全局函數；改為派發 `pf:lightbox-close`（`keepUrl` 在 detail），燈箱入口監聽。跨 bundle 語義不變，避免全局屬性覆蓋風險
- **字號階梯統一 1.2**：`:root` 新增 `--ratio-modular: 1.2`，以 body=1em 為錨推導 meta/small/lead/H3/二級區塊/H2/H1；日誌 H1–H4 映射 secondary/sub/tertiary/lead，footer 跟 small；展示級 3em/6em 例外不變
- **圖標標尺統一 1.2**：`--icon-xs/sm/md/lg/xl` 以 `--icon-md: 1em` 為錨按 `--ratio-modular: 1.2` 推導（0.694/0.833/1/1.2/1.44）；控件 2.5/3em 不變
- **透明度階梯按 1/φ**：新增 `--alpha-strong/medium/subtle/faint`（0.618/0.382/0.236/0.146，由 `--ratio-golden` 逐級推導）；`--color-accent-*` 與燈箱暗色面板改引用此階梯
- **正文行高改黃金比**：`body` 與局部 1.6 行高由字面量改為 `var(--ratio-golden)`（1.618）
- **色相關係精確化**：暗色 `color-bg` 202.5 為錨，`color-accent` / `--dark-accent` 172.5（Δ30°）、`--dark-lum-curve` 52.5（Δ120°）；亮色 `color-bg` 214.3 → `color-accent` 184.3（Δ30°）；僅改 hue，S/L 不變
- **間距標尺改 1.2 跨檔**：`xxs/xs/sm` 維持 4px 基準，`--space-md: 1em` 為錨，md 以上（lg…mega）按 `--ratio-modular: 1.2` 逐級遞推（19.2 / 23.04 / 27.65 / 33.18 / 39.81 / 47.78 / 57.33px）；燈箱圖片區/面板頂部留白改用獨立的 `--lightbox-topbar-h: 4em`，不再隨間距標尺變化
- **日誌閱讀欄比例與全局容器**：正文 42em，左右留白各 `42 / φ² ≈16.044em`（欄寬 : 單側留白 = 2.618 : 1）；`--container-width` = 42em + 2 × 留白 ≈74.088em，導航/頁腳/所有頁面容器同步收窄並與日誌外緣對齊；可用寬度不足時留白按寬度收縮、最小 1em
- **暗色弱化文字對比度達標**：`--color-text-muted`（暗色）與 `--dark-text-muted` 亮度由 40% 提升至 49%，對暗色背景對比度 3.25→4.53:1（WCAG AA）；亮色 43.9% 保持不變
- **局部 CSS containment**：`.masonry-row` / `.photo-card` / `.category-card` / 日誌正文 `figure` 加 `contain: layout style`，隔離局部布局與樣式計算；不含 paint、不裁懸停陰影；未引入 `content-visibility`
- **窄屏導航下拉高度自適應**：移除 `.nav-dropdown` 展開態硬編碼 `max-height: 10em`；`nav-dropdown.js` 展開前讀 `.nav-dropdown-inner.scrollHeight` 寫入 `--nav-dropdown-h`，resize/orientationchange 時對已展開項重測
- **過渡 token 合併**：`--transition-fade` 併入 `--transition`（0.3s standard）、`--transition-page` 併入 `--transition-layout`（0.35s standard）；時長不變，顏色/邊框與頁面/菜單滑動曲線隨之統一
- **設計 token 收口**：`--ratio-type` / `--ratio-space` 合併為 `--ratio-modular`（1.2，字號/圖標/間距/控件共用）；`--control-md` 由 `--control-sm × 1.2` 推導；導航高度收斂為 `--header-h: 4.5rem`（導航高度/頁面上邊距/日誌錨點共用）；`--radius-image` 併入 `--radius-xs`（直接引用，無語義別名）
- **燈箱分析區高度自適應**：移除展開態硬編碼 `max-height: 80em`；展開前讀 `wrap.scrollHeight` 寫入 `--lb-analysis-h`，圖表異步渲染/換行時由 ResizeObserver 重測
- **陰影 token 收口**：`--shadow-card` / `--shadow-pop` 的偏移與模糊改引 `--space-*`，透明度改引 `--alpha-faint`
- **行高 token 化**：新增 `--leading-none/tight/heading/body/relaxed/reading`，移除 SCSS 全部行高字面量（1.3/1.5/1.7/1.8/1.9/2）；1.7/1.9 收斂為 1.8，正文仍為 φ
- **Item 級 DOM 狀態清零**：圖片 load/reveal 標記、masonry 作品/圖片緩存、輝光 ready、背景層 shown/stale、篩選冪等標記、圖表骨架/補間緩存全部改 WeakMap / WeakSet；DOM 元素不再掛 `_xxx` 下劃線屬性
- **純 UI 遮罩 alpha token 化**：alpha 階梯向下補 `--alpha-faintest` / `--alpha-ghost`（1/φ）；燈箱控件、輪播遮罩、卡片懸停、陰影與邊框等非文字 alpha 改引 token，文字透明度與數據可視化分段底色保留
- **斷點一致性檢查**：新增 `tools/style-lint/check_breakpoints.py`，CI 校驗 JS 常量、SCSS 媒體查詢與 `--layout-tier` 入口/出口 +20px 滯回
- **燈箱輝光越界**：`.lightbox-img-area` 全寬度改為 `overflow: visible`，輝光不再被圖片區邊界裁出硬邊；面板透明、內容繪製在輝光之上
- **修復燈箱跨斷點面板抖動**：移除 `panel-layout-in` / `panel-inner-layout-in` 面板斷點動畫及 768px 內層監聽，瀏覽器全屏跨 768/1000 時面板不再閃爍或滑動；僅保留圖片區 `img-layout-in` 柔化
- **分類/系列卡片窄屏斷點對齊瀑布流**：列數改為 1/2/2/3——501–768px 由單列改為兩列，769–1000px 維持兩列，>1000px 三列；首頁預覽在兩列區間顯示 4 張（2×2），單列與三列區間各顯示 3 張
- **分類/系列卡片流體排版**：標題/張數字號與內邊距按視口 500–1000px 線性過渡；下限對齊瀑布流懸停資訊（`--size-small/meta` + `--space-xl/sm/xs`），上限維持寬屏原設計（`--size-lead/small` + `--space-xxl/lg/sm`）
- **瀑布流 FLIP 與篩選重啟拆分**：`masonry.js` 的跨檔位 FLIP 幾何/動畫/臨時行收回遷移到 `masonry-flip.js`；篩選重啟（淡出銜接/`_restartPromise`）遷移到 `masonry-filter.js`，行計劃重建收斂為共用 `rebuildPlanState`；行為不變
- **瀑布流狀態單源**：掛在 `#masonry-grid` 上的 26 個下劃線屬性遷移到 `masonry-state.js`（WeakMap，經全局 Symbol 在 list/lightbox 頁面入口間共享）；`lightbox-collection` / `lightbox` / `gallery-filter` 改經 `getPlanItems` / `getGridGen` / `getRestartPromise` / `getOriginalOrder` 讀取，masonry/flip/filter 內部經 `getMasonryState` 讀寫；行為不變

### Removed
- **燈箱「背後的故事」移除**：有日誌承載故事，燈箱不再顯示照片描述——移除 `[params.lightbox].story`、`.lightbox-story*` 樣式、`lightbox.js` 的故事渲染、照片卡 `data-description`、JSON-LD description 與 `lightbox_story` i18n；照片數據的 description 字段一併移除；`lightbox-story.html` 不再被引用（留空殼）
- **畫廊年份干支背景移除**：照片歸檔頁選中年份時不再顯示天干地支水印——移除頁頭干支 DOM（`yearMarks`）、`gallery-filter.js` 的 `syncYearGanzhi`、`.gallery-year-ganzhi` 樣式與 10 天干/12 地支 i18n 鍵；`utils/ganzhi.html` 不再被引用（留空殼）；年份篩選、頁頭標題/計數與其餘頁頭行為不變
- **日誌簡化遺留配置清理**：移除 `journalTagCloudMin/MaxFontSize`、`[markup.tableOfContents]`、未使用的 `clock` / `hash` / `sidebar` 圖標、`.footprint-map-legend` 查詢、子導航 `params.match` 分支，以及「故事 / 日誌控制組」過期註釋

### Fixed
- **訂閱源描述換行失效**：`<description>` 由純文本改為轉義 HTML，換行以 `<br />` 輸出；多數閱讀器按 HTML 渲染描述、會把純文本換行折成空格，照片參數與日誌摘要原先生成一行（2026-12-07）
- **日誌標題錨點可訪問性與幾何**：錨點移出標題（不再併入標題無障礙名、不再多一個標題內 Tab 停靠點），以 `.journal-heading-wrap` 定位；錨點改 flex 盒並按行盒中心對齊（此前繼承正文行高 2，圖標比標題視覺中心低約 18px）；各級錨點字號跟隨標題（h2 1.8 / h3 1.6 / h4 1.4），窄屏右側常顯時同樣垂直居中
- **日誌標題錨點 hover 可達**：錨點右內邊距兼作與標題的間距和 hover 命中橋，鼠標從標題移向圖標不再落入兩者之間的空隙；錨點改為始終可命中（此前 `pointer-events: none` 使隱形圖標無法被 hover，移向圖標途中即淡出）
- **日誌缺日期構建期報錯**：日誌列表對零日期 `errorf`，不再落入 0001 年分組
- **日誌相鄰連結空項**：首篇/末篇的空佔位在 ≤768px 單列時隱藏，不再為最新文章的下一篇入口留出空行
- **返回頂部按鈕尺寸**：移除 `.back-to-top` 的 `font-size: var(--size-control-font)`，按鈕/圖標恢復 48px / 20px
- **正文渲染鉤子作用域**：標題錨點僅用於 journal / about 的 h2–h4，圖片 figure/圖注僅用於 journal / about；其他分區回退普通標題/圖片，系列正文不再出現裸錨點圖標與無樣式 figure
- **標題錨點點擊修飾鍵**：`journal-anchor.js` 對 Ctrl/Cmd/Shift/Alt 與非主鍵早退，保留瀏覽器新標籤打開行為
- **日誌圖注 i18n**：圖注改用 `journal_figure_caption` 格式串，不再硬編碼符號與空格拼接
- **日誌字號與間距標尺**：h3/h4 字號登記為 `--size-journal-h3/h4`；`--journal-media-gap` 改為 `1em × line-height`；引用字體改用 `var(--font-meta)`

## [0.25.0] — 2026-12-02

### Added
- **照片坐标优先取 EXIF GPS**：预处理管线新建条目时直接读取原图 GPS IFD 写入 `lat`/`lng`（度分秒转十进制度 6 位小数、S/W 取负），没有坐标（缺 ref/经纬度、越界、(0,0)）一律留空；同名换图仅在新图自带 GPS 时更新坐标，不抹掉地址地理编码结果；新增 `backfill_gps.py` 一次性回填（自带 GPS 的坐标覆盖地理编码旧值），`geocode-photos.py` 只处理仍缺坐标的条目
- **燈箱節氣標識**：照片拍摄日期命中二十四节气当天时，日期行左侧（日期值前）以篆书字形显示完整节气名（如「小雪」），外圈胶囊描边与文字取印泥朱红（`--color-seal`）、字号/内边距与分类标签胶囊一致，描边用伪元素绘制、不占布局（有无节气时日期行行高一致），篆书文字与日期按视觉中心对齐；只按日期当天匹配、不看交节时刻（同一天上午拍摄仍归当天节气）；日期表由 `tools/solar-terms/generate.py` 生成到 `data/solar_terms.toml`（2010–2040），节气名走 i18n（24 个 `solar_term_*` 键）；字体为霞鶩篆書的 OFL 1.1 授权子集（含节气与干支用字，约 14 KB），在主样式声明、灯箱与画廊页共用，有对应标识时才下载，授权文本随字体目录分发；标识随切图切换，空值不占位，无动画
- **首頁區塊卡片上限與「查看全部」入口**：分類/系列區塊寬屏（>1000）只顯示前 3 張、中屏（769–1000）前 4 張、窄屏（≤768）前 3 張（CSS 按斷點隱藏 `nth-child` 超出卡片，卡片仍渲染、無 JS 依賴，僅首頁生效）；第 4 張跨斷點進出帶 0.2s 淡出/淡入——`display` 走 `allow-discrete` 過渡（結束才真正 `display:none`）+ `@starting-style` 補起始透明度，不再瞬變；區塊標題右側新增文字鏈入口「查看全部分類」「查看全部系列」（muted 小字 + chevron，hover 強調色），與標題同排指向 `/categories/`、`/series/`（新增 i18n `home_more_categories` / `home_more_series`）
- **機身商用名映射**：新增 `data/camera_models.toml`（`[[camera]]` 表：EXIF 機型代碼 → 商用名）與查表 partial `utils/camera-name.html`（`partialCached`、variant 取機型代碼，未收錄原樣回退）；關於頁機身排行與燈箱「機身」行統一顯示商用名（如 `HUAWEI EBG-AN00` → `HONOR 30 Pro`）
- **畫廊年份干支背景**：全部作品页选中具体拍摄年份时，页头标题区右侧淡入该年的天干地支（篆书竖排、浅灰背景，右侧与页面内容同边距；窄屏保持 6em、不缩小，与标题重叠时位于文字下层作背景）；按公曆年计算（2026 = 丙午），「全部」与「2024 前」合并档不显示；新增 `utils/ganzhi.html` 与 10 天干/12 地支 i18n 键，筛选 JS 只切条目 `is-visible`，CSS 淡入/交叉淡入并支持减弱动态；字体子集扩充干支字符、`@font-face` 移至主样式

### Changed
- **燈箱控件圖標懸停回饋**：播放、全屏、放大鏡與左右箭頭圖標懸停時輕微放大（1.12×，彈簧），與控件底色/顏色反饋同步；關閉叉號保持旋轉 90°
- **分類/系列卡片改疊字樣式**：封面鋪滿卡片，標題與張數壓在底部漸變上（複用照片懸停的 `--photo-hover-overlay` 與白字 token），右側帶與返回頂部/燈箱控件同款的帶尾箭頭（圓形描邊、無陰影）；懸停只上浮、不縮放；信息層字號與內邊距使用固定標尺，不隨卡片寬度縮放；首頁、`/categories/`、`/series/` 與頁面底部「其他分類/系列」入口統一為同一 `.grid` 疊字卡（1/2/3 列），不再使用 4/2 列小卡
- **系列卡片改按最新照片排序**：系列目錄卡片（系列頁、首頁「系列」區塊、詳情頁「其他系列」）由「封面照片在展示順序中的位置」改為按各系列全部照片（含內頁）拍攝時間最大值降序；同刻按系列名升序（穩定排序保留）；剛更新過照片的系列排最前
- **導航與欄目更名、歸檔頁改址**：導航父級「作品」改「相簿」，子項改「分類」「系列」「歸檔」，三個欄目頁標題（`<title>`/頁頭）同步；全部作品頁地址由 `/gallery/` 改為 `/archives/`——內容目錄改名、選單連結、列表模板的篩選條件判斷、首頁輪播入口與 RSS 燈箱深鏈同步，舊地址不保留跳轉；首頁輪播按鈕文案仍為「查看全部作品」
- **頁腳訂閱改新窗口打開**：頁腳「·RSS」連結加 `target="_blank" rel="noopener"`，點擊不再離開站內頁面去顯示 XML；站內導航攔截本就放行新窗口連結，SPA 換頁不受影響
- **画廊干支水印按需加载**：篆书字体只在水印可见时应用，未选年份不再下载；年份筛选关闭时不生成干支 DOM，页头裁剪只作用于带水印的画廊页
- **页面无关 partial 缓存与校验**：`series-url` / `solar-term` / `ganzhi` 改用 `partialCached`；`photo-card` 复用年份变量；节气/干支 i18n 缺键改为构建期 `errorf`
- **图片卡与关于页统计卡圆角收窄**：新增 `--radius-image`（0.25em / 4px），瀑布流照片卡与底部入口小卡改为 4px，分类/系列大卡、关于页统计卡与足迹地图框改为 8px（`--radius-sm`）；下拉、按钮、弹层等 UI 圆角不变
- **圖表說明文字兩端對齊**：問號浮窗文案由靠左改為兩端對齊（`text-align: justify` + `inter-ideograph`），末行維持自然寬度、不拉伸
- **說明浮窗改毛玻璃**：問號浮窗底色由不透明卡色改為半透明（取 `--dark-card` 分量、0.6），並以 `backdrop-filter` 模糊 + 提飽和透出燈箱背景照片色調；邊框、陰影與文字配色不變
- **CI 部署串行化与最小权限**：workflow 新增 `workflow_dispatch`、`concurrency`（同组取消在途 run）与 `permissions: contents: read`，避免连续推送时两个部署并发 force-push 互相覆盖
- **照片管线依赖锁定**：`requirements.txt` 固定 `Pillow==13.0.0` / `oss2==2.19.1`，并注明升级前需用样图对比输出图哈希与分析 JSON（Pillow 解码/缩放差异会改变水印与分析数值）
- **文档按主题分层**：原 `.claude/CLAUDE.md` 的完整规格拆到 `docs/`（架构 / 布局 / 灯箱 / 样式 / 管线 / 质量），CLAUDE.md 只保留工程约定与文档索引；README 的瀑布流算法与灯箱分析章节改为指向 docs 的短指针，并修正地点 slug 必填、照片坐标用途两处过期口径
- **首页主标题语义化**：hero 标题由 `h2` 改为 `h1`，`.carousel-overlay` 的入场动画选择器改为 `.carousel-hero-title`（字号仍由类名控制、视觉不变），首页文档大纲补齐唯一主标题
- **灯箱标题读屏播报**：`#lightbox-caption` 加 `aria-live="polite"` + `aria-atomic="true"`，切图后标题变化由读屏播报；对话框的 `aria-labelledby` 不变
- **分类白名单构建期校验**：`photo-sorted.html` 在唯一入口按 key 去重校验 `category` 是否匹配 `content/categories/<key>/`，拼错即 `errorf`，避免该分类照片从分类页静默消失；错误文案走 i18n（`error_photo_category_unknown`，分隔符取 `error_list_separator`）
- **构建期文案统一 i18n**：18 处模板/内容适配器 `errorf`/`warnf` 文案收编到 `error_*` 键（bird-registry 10、series-url、series/single、list warnf、about-stats warnf、footprint 适配器 3、分类校验 1），`%q` 值由模板预格式化、分隔符取 `error_list_separator`，模板不再硬编码中文
- **足迹地图高/低精度轮廓衔接**：省/国界区域使用自身高精度填充与描边；高精度区块用单层 `--color-map-region-fill` 深色实色（与之前两层叠加的深度一致），深色块边缘严格等于高精度轮廓；低精度陆地填充与描边在高精度区域内都由 SVG mask 挖掉，区外保留低精度海岸线，两套线在省/国界处直接衔接、中间轮廓闭合无缺口。海外国家主岛（跨度 >2° 且落在国界 bbox 内）的低精度填充与描边整条隐藏，由高精度国界提供轮廓；实心小岛保留填充和描边，长条/退化 sliver 整条不绘制，既保留小岛轮廓又消除东海—日本一带多余的细直线闭合轮廓；朝鲜、印度、俄罗斯等大块周边地区正常显示；省/国悬停色块恢复为旧版叠加色
- **水印管线移除 Pillow 旧 API 死回退**：`watermark.py` 的 `getdata()` 与 `textsize()` 回退在锁定的 `Pillow==13.0.0` 下均不会触发（`getdata` 已 deprecated、`textsize` 已移除），改为直接调用 `get_flattened_data()` / `textbbox()`；同步 `docs/pipeline.md` 兼容性描述
- **明暗主题默认跟随系统偏好**：无本地选择时首帧按 `prefers-color-scheme` 初始化（本地选择仍优先并持久化）；用户切换后写入 localStorage，系统偏好变化仅在无本地选择时即时跟随；无 JS 时由 `prefers-color-scheme: light` 媒体查询套用亮色 token
- **照片数据按年分片与同日手动调序**：照片数据由单文件拆为 `data/photos/`（`pre-2024.toml`、`2024.toml`…），站点按年份降序拼接、文件内即展示顺序（新→旧）；同一天想调先后直接移动条目，管线重跑/回填保留既有顺序，新照片按拍摄时间插入对应年份分片；管线配置改为 `photos_dir` + `photos_split_from_year`，回填与地理编码脚本统一支持分片目录；足迹地点聚合最新/最早时刻改按 max/min 计算，不受调序影响
- **筛选栏渐隐遮罩改为左右连续深度**：取消 8px 死区；左右两端渐隐深度分别随已滚动距离 / 右侧剩余可滚动距离连续变化——48px 内由无渐隐平滑加深到满格，滚到对应端点时该侧完全消失；遮罩由 CSS 变量驱动，滚动时每帧最多更新一次
- **關於頁機身排行逐台列出**：取消「拍攝數 < 5 歸併其他設備」的聚合，每台機身各佔一行（數量 desc、同數按名稱 asc）；移除不再使用的 `stats_other_device` 文案鍵
- **设计 token 改为全英文档位命名**：`:root` 内的数字命名收口为字母档位——间距 `--space-xxs … --space-mega`（原 `--space-4 … --space-96`，行尾注释保留 16px 基准像素值）、字号 `--size-heading-primary/secondary/tertiary`（原 `--size-h1/h2/h3`）、细圆角 `--radius-hairline`（原 `--radius-2xs`）、主题色透明度 `--color-accent-faint/subtle/medium/strong`（原 `--color-accent-15/30/50/75`）；布局档位值由 0/1/2/3 改为 xs/sm/md/lg，`breakpoints.js` 映射为数值等级供既有比较逻辑使用；编译后 CSS 反向映射逐字节一致，渲染值不变

### Fixed
- **直方圖端點抬升**：R/G/B 通道直方圖改在寬色域統計（線性 sRGB → ProPhoto 原色 → sRGB 傳遞函數編碼），8-bit sRGB 在飽和暗部/亮部把單通道削到 0/255 造成的端點堆積不再壓扁其他曲線；中性色與明度曲線/影調分區同軸，明度/九調/剪裁/飽和度/色相/色卡口徑不變；`ANALYSIS_VERSION` 升至 v6，分析 JSON 全量重算
- **干支水印淡出時字體閃變**：切回「全部」/合併檔時，水印保留 `is-visible`（篆書字體不提前回落），改由 `is-leaving` 將透明度歸零，過渡結束再移除兩類；此前字體先回落宋體再淡出，出現 0.3s 閃變
- **關於頁統計卡片換列動畫回彈**：兩處修正——(1) 換列 FLIP 的 First 基準由 ResizeObserver 回調現場量測改為「上一幀緩存矩形」：回調執行時佈局已按新視口寬度重排，現場量測會把舊列數在新寬度下的拉伸結果當起點（寬化時卡片先被拉成近整頁寬再縮回，CDP 逐幀採樣實測起點 1160px、終點 572px）；(2) 拖動縮放期間動畫在途、容器寬度再次變化時，以「當前可視矩形」為 First 重新定向，並改用更短、前段更快的緩動（250ms `--ease-soft`，標準曲線起始斜率近 0、逐幀重啟會幾乎不前進）——此前卡片寬高被釘在跨越那一刻的目標上，繼續拖動後比容器更寬、動畫結束清理內聯樣式時彈回（實測 720px 釘住約 400ms 後跳回 660px）；重定向後目標始終跟隨當下佈局，拖動中過渡連續、鬆手約 0.2s 收斂，離散跳變（最大化/還原/旋轉）仍用標準 FLIP 曲線
- **首页副标题窄屏贴边**：首页轮播覆盖层补左右内边距（`var(--space-md)`，与导航栏一致性口径），长副标题在窄屏不再占满整行、贴住视口左右边缘，且文字左右缘与导航栏内容对齐
- **照片管线输出延迟到结束才显示**：`setup_windows_stdout` 由 `detach` + `codecs.StreamWriter` 改为 `reconfigure(encoding="utf-8", line_buffering=True)`（兜底同口径的 `TextIOWrapper`），恢复逐行 flush；此前 stdout 退化为块缓冲，处理期间看不到进度、跑完才一次性输出
- **燈箱鏡頭型號截斷與大寫**：截斷規則補上「焦距/光圈」寫法（如 `Viltrox AF 16/1.8 Z`，此前只認 `f/x-x`，後綴 `Z` 截不掉），並支援光圈不帶斜槓的寫法（`F4`）；展示值統一轉大寫（`VILTROX AF 16/1.8`），照片數據仍保留 EXIF 原樣

## [0.24.0] — 2026-11-15

### Added
- **订阅描述附拍摄参数与作品链接**：`/index.xml` 每条作品的描述由「地點 · 日期」扩展为「地點 · 日期 · 焦距 · 光圈 · 快門 · 感光度」，另起一行以「來源」标签给出该作品的灯箱深链（`gallery/?p=<照片名>`）；单位与分隔符沿用灯箱已有的 i18n 值格式与 `list_separator`，缺失字段自动省略、不留悬空分隔符；频道说明同步更新
- **页脚订阅入口**：页脚版权行末尾接「·RSS」链接（指向首页订阅源 `/index.xml`），整行渲染为「© 2026 Guanqr·RSS」，窄屏仍居中单行；新增 `params.enableFooterRss` 开关（缺省开启，false 时整段省略、不留悬空分隔符），分隔符与链接文案走 i18n，链接沿用版权行的既有链接样式
- **图表说明改为问号气泡**：灯箱图像分析四个区块（影調/色卡/飽和度/色相）的标题右端各放一个圆形问号按钮（`margin-left: auto` 贴区块右缘、图标与标题同字号并 flex 居中），点击弹出该区块全部图表与计算方法的说明；图表小标题只保留纯名称（直方圖/曝光灰階/飽和度分佈/色相分佈），不再附括号解释；说明文案按区块合并并补上口径（Rec.709 明度、P50 中位數、中灰 ±1 檔分區、P5–P95 區域與動態範圍、HSV 飽和度分段與均值、36 段色相加權與黑白判定、16 級量化＋k-means 的色卡算法），全部走 i18n；分析区自身 `overflow: hidden`（开合过渡所需）无法承载浮层，气泡改挂在灯箱根节点下以 fixed 定位，按按钮矩形摆放并钳制在详情面板范围内（面板矩形 ∩ 视口，面板比气泡窄时先收窄气泡宽度，`max-height` 取面板可用高度、长文案在气泡内部滚动并隔离 overscroll）；打开后页面/详情区一旦滚动（含抽屉滚底动画）、视口尺寸变化或开始拖拽即自动收起，不跟随滚动；气泡内部滚动/点按不触发收起，点气泡外任意处、再次点按钮、Esc 或关闭灯箱均收起，切图与抽屉手势不受影响；新增 `help_circle` 图标与 `--z-lightbox-pop` 层级 token；气泡出现/消失均为 opacity 淡入淡出——收起先摘 `is-open` 淡出、过渡结束才 `hidden`（避免 display:none 闪断），淡出途中重新打开会取消隐藏并淡回、不闪断，减弱动态时直接切换
- **照片卡悬停显示地点与日期**：瀑布流卡片悬停信息层第二行改为「地点 · 日期」——地点取 `photo.toml` 的 `location`、日期沿用 i18n 完整格式，任一为空自动省略；不再展示焦距/光圈（灯箱 EXIF 不受影响），触屏无悬停不显示

### Changed
- **足迹点迹缩小并加辉光**：照片点迹的光晕半径 6→3px、核心半径 2→1px（视觉面积约为原来的 1/4），缓解同一地区坐标相近照片叠成一团的问题；光晕改由 `radialGradient` 填充（`--color-accent` 中心亮、边缘透明衰减），呈现柔和发光、零滤镜成本；结构与纯展示语义不变
- **地图几何增量编码**：`land-10m.json` / `provinces.json` / `countries.json` 由绝对坐标改为「首点绝对值 + 相邻差值」编码，渲染端逐点累加还原；量化点集与 SVG 路径逐位不变（实测 784 条陆地 path、35 条区块 path 的 `d` 摘要完全一致），三份数据 584 KB → 347 KB（gzip 182 KB → 92 KB，约 −50%）；`generate-maps.py` 统一输出 `{quant, delta, data}`，land 体积上限由 350 KB 收紧为 200 KB 以保持原 0.08 容差；前端兼容 SW 缓存中的旧格式（裸数组 / 无 `delta` 字段）
- **灯箱样式独立打包**：灯箱组件从 `main.scss` 拆到独立的 `scss/lightbox.scss`，编译为 `css/lightbox.<hash>.css`（31.7 KB / 5.2 KB gzip），由 `lightbox-boot.js` 在首次启动灯箱时注入——首访主样式由 83.1 KB 降到 51.5 KB（gzip 13.4 → 9.1 KB），灯箱未打开过的访客不再下载这部分；样式 / 骨架 / 入口三者并行加载，样式就位后才初始化（不闪无样式），骨架先以 `display:none` 注入、成功后才放出（CSS 失败时不残留裸壳、下次点击重试），悬停或键盘聚焦预启动会提前拉取、点击时通常已就绪，加载失败移除 `<link>` 并在下次点击重试；不产出 CSS 的占位符与 mixin 抽到 `base/_primitives.scss` 供两个入口共用（`_base.scss` 经 `@forward` 保持既有 `@use "../base/base" as *` 写法不变，不重复输出公共样式）
- **字号配置收口**：`hugo.toml` 只保留 `baseFontSize`，删除 `sizeH1–H3` / `sizeLead` / `sizeBody` / `sizeSmall` / `sizeMeta` / `sizeFooter` 八个参数；其余档位按固定倍率写进 `_base.scss` 的 `:root`（`--size-*`，em 随根字号等比缩放），`site-fonts.html` 只注入 `--base-font-size`；实测默认渲染逐值不变（变量值与 computed px 摘要一致），把 `baseFontSize` 改成 `20px` 后各档位按比例放大（主标题 48→60、H3 24→30、页脚 14→17.5），字号比例不再需要用户逐个维护
- **OSS 上传并发**：`sync_new_photos` 先收集待上传清单（列表与跳过判定不变），再按 `max_workers`（默认 4、1 = 串行）并发上传；oss2 `Bucket` 内部复用 requests.Session，多线程共享不保证安全，每个 worker 用同凭证新建线程本地实例、主线程实例只负责列目录，上传结果仍按文件名顺序打印；本地假 Bucket 实测（6 张 × 0.1s 延迟）：串行 0.602s → 并发 0.203s
- **灯箱壳模板按区块拆分**：`lightbox-shell.html` 由 355 行降到 69 行，只留容器骨架、图片区、面板底栏、箭头与缩略图条；顶栏、地点/日期+EXIF、图像分析、故事、觀鳥圖鑑分别拆到 `components/lightbox-{topbar,meta-exif,analysis,story,bird}.html`，各自接收 `lbCfg`/`birdRegistry` 上下文；纯模板结构整理，浏览器结构检查（50+ 个元素 id、EXIF 6 项、区块标题 9 个、问号 4 个、图鉴 4 级分类、鸟种标签数据）与既有 23 项交互回归全部通过，渲染结果不变
- **灯箱图表绘制层独立成模块**：`lightbox-analysis.js` 中的曲线派生、直方图/区域尺/色卡/饱和度/色相绘制与补间动画（约 390 行）抽到 `lightbox-charts-paint.js`（404 行，纯渲染、不持加载状态），`lightbox-analysis.js` 由 516 行降到 211 行、只保留拉取/缓存/schema 校验/代次守卫与渲染编排；两者仍在同一个按需 entry 内，灯箱首开体积不变；浏览器回归 23/23 通过（图表曲线、图例、色卡、气泡与抽屉行为逐项一致）
- **瀑布流排版数学独立成模块**：`masonry.js` 中与 DOM 无关的纯函数（行高公式、贪心分行、末行放大判定、行内宽度分配、正方形判定）抽到 `masonry-layout.js`（104 行，零 DOM 依赖，可独立复算/单测），`masonry.js` 由 1159 行降到 1037 行、只留行容器/补载/FLIP 编排；拆分前后在真实页面逐值对比（桌面 21 行计划 + 跨档 27 行计划 + 已渲染行高/图片尺寸，摘要完全一致），行为零变化
- **图像分析与觀鳥圖鑑按需加载**：两块代码拆成独立 entry，不再计入灯箱首开——`entries/lightbox-analysis.js`（10.6 KB / 4.0 KB gzip）首次展开分析才下载，`entries/lightbox-bird.js`（6.4 KB / 2.7 KB gzip）首次遇到鸟种/观鸟系列照片才下载；灯箱入口由 70.6 KB 降到 57.8 KB（gzip 23.1 → 18.6 KB），从未展开分析、也未浏览鸟种照片的访客不再为这两块付费；分析数据预取拆到 `lightbox-analysis-data.js`（只拉 JSON、不加载渲染器；仅在分析触发行存在时发出，按 URL 记忆 + 在途去重，打开/切图仍预取当前 ±1、展开直接命中缓存）；分析渲染器 entry 加载失败时显示失败卡片（隐藏空图表框，重试后恢复）；图鉴模块异步就绪后按「当前照片」渲染，快速连切不会错配资料
- **地点注册预置全国省级地区**：`locations.toml` 预登记 34 个省级地区（含港澳台），`map_names.py` 同步全量省名映射；内容适配器改为只为照片实际使用的地点生成页面，预留但无照片的地区不产生空页；新增国内照片地点无需再改注册表/映射
- **明度直方图分区底色提亮**：三分区底色由 5%/10%/5% 调为 6%/12%/6%（亮色主题 12%/6%/12%），中间调更突出；最亮一档与饱和度分区的高饱和底色同为 12%，两个图表视觉一致
- **饱和度图分界改为区域底色**：灯箱图像分析的饱和度直方图不再画低/高饱和度分界虚线，改为三段区域底色（分段值仍取 JSON `satBounds`），与明度直方图的分区底色同一套视觉；均值虚线保留；新增 `--color-sat-zone-low/mid/high-bg`（暗色白基、亮色黑基、灯箱固定暗色各一组）
- **灯箱首开等待优化**：指针悬停作品卡（桌面）或键盘聚焦时后台预启动懒加载（注入骨架 + 加载灯箱入口），真正点击时灯箱已就绪、不再等待；没打算打开灯箱的访客不额外加载，触屏首点仍按原懒启动，失败留给点击重试
- **组件尺寸标尺**：新增 `--icon-xs/sm/md/lg/xl`（0.75/0.875/1/1.25/1.5em）与 `--control-sm/md`（2.5/3em）两组 token；导航/EXIF/图表/统计图标、灯箱圆形按钮、返回顶部、主题切换与汉堡按钮统一收编（0.7→0.75、0.8/0.85→0.875、0.9→0.875、0.95→1、1.1→1.25、1.4→1.5、2.5/2.75→3em）；定位偏移的 `1em/2em` 同步换成间距 token；缩略图高 2.75em、图表高、色卡、头像、统计列宽等媒体/数据尺寸保留
- **样式标尺自检接入 CI**：新增零依赖脚本 `tools/style-lint/check_style.py`，扫描 SCSS 的 margin/padding/gap、font-size，以及 width/height/top/right/bottom/left 的 em/rem 字面量（`var(...)` 内默认值不计），例外行须带 `style-lint-ignore` 注释；滚动条粗细、灰阶括号偏移、悬停桥接带等同步换成 token，媒体/数据尺寸（图表高、色卡、头像、数据条等）补例外标记；页面容器的横向 `1em` 同步换成 token；CI 在构建前运行该检查，Hugo 构建增加 `--panicOnWarning`
- **粗描边统一为 3px**：灯箱加载圈与足迹地图加载圈的 `0.2em`（3.2px）改为 `0.1875em`（3px），与关于页头像边框同值，移除不在 4px 栅格上的散值
- **字号标尺统一**：字号收敛为 H1 2.5 / H2 2 / H3 1.5 / lead 1.25 / body 1 / small 0.875 / meta 0.75 七档，新增 `--size-lead`，Footer 并入 Small（均 0.875），Meta 0.8→0.75；散值按就近档位归并——0.7/0.72→0.75，0.8/0.85/0.9→0.875，0.95/1.05→1，1.1→1.25、1.2→1.25、1.35→1.5，2.6→2.5、3.2→3；仅保留 3em/6em 两个展示尺寸（空状态图标、404 大字）；照片悬停标题与入口卡标题统一为 0.875
- **间距标尺与页面级留白统一**：新增 `--space-4 … --space-96`（4px 基准、名称即设计像素值）作为 margin/padding/gap 的唯一档位，页面结构、卡片内边距、页脚/空状态/关于页等改为 token；页面内容顶部统一为 2em——分类/系列列表 2.5→2em、系列详情窄屏 1→2em；页尾「其他」入口 margin-top 1.7→1.5em；照片与入口卡的叠加信息 padding 1.6/0.6→1.5/0.5em；关于页图标间距 0.45/0.35→0.5em；移除窄屏重复的 masonry 顶部声明；所有回落值均落在 4px 栅格上；非灯箱组件内部间距同步收敛——头部下拉/导航、轮播按钮与指示器、画廊筛选、足迹弹层、系列与关于页的 0.35/0.45/0.55/0.875/1.1/1.2em 等散值并入最近档位（如 0.35→0.25、0.55→0.5、0.875→1、1.2→1.25）；灯箱内部（详情触发行、觀鳥圖鑑、图表区、详情面板、图片区、缩略图条）同样收敛（1.1→1、0.6→0.5、0.45→0.5、0.375→0.5em 等）；EXIF 4.5rem/4.5em 对齐口径、箭头列 5.5em、关闭按钮 4.25em、汉堡图标/转圈居中偏移与 2px 发丝缝作为几何例外保留并注释
- **光标跟随的卡片边框高亮**：照片卡与分类/系列卡悬停时，原有整圈强调色边框保留，鼠标所在位置附近的一段边框再叠一层全强调色光晕，形成「鼠标在哪一侧、哪一侧亮起」；新增 `card-glow.js`（事件委托、逐帧合并写入 `--card-glow-x/y`）与 `components/_card-glow.scss`（透明边框 + 三层背景绘制：实色卡底裁 padding-box、径向光晕与整圈强调色裁 border-box，高亮与边框线完全重合，不遮图片/文字、不拦截指针），触屏设备不启用；整圈底色也由该背景层绘制，`card-hover` 不再单独改 `border-color`——此前底端入口卡的高特异性 hover 规则会把透明边框盖回整圈强调色，导致其亮度与照片卡不一致；光晕半径取卡片短边，光标到最近边框的距离与半径同比例，首页目录大卡与瀑布流/入口小卡亮度一致；参考 GitHub 首页卡片的边框效果
- **分类卡片不再显示描述**：首页「分類」区块、`/categories/` 目录页与页面底端「其他分類/系列」入口卡的分类卡片统一移除分类描述（诗句），只保留封面、分类名与张数，卡片信息区更紧凑；模板层不再输出描述节点，对应卡片样式一并移除
- **底端「其他系列/分類」入口改叠字小卡**：原先复用首页目录大卡（3 列，单卡宽≈447px、高≈370px），放在瀑布流作品（≈337×225）下方比作品本身还大、喧宾夺主；改为与瀑布流同节奏的 4 列、0.5em 间距、3:2 封面，标题与张数压在封面底部渐变上（复用照片悬停信息的 token），卡片高度与作品照片一致，右侧加 `arrow_up_right` 大箭头标示可跳转（斜向箭头暗示「进入页面」，跨标题/张数两行垂直居中、贴右边缘，悬停沿 ↗ 方向轻移）；封面取图降一档（`imageSizes.gallery` 800，首页/目录大卡仍用 1000）；入口网格改用独立类，由 `cards-flip.js` 按列数基准 2 接管（2/3/4 列），跨档换列与首页/目录卡共用同一套 FLIP 与滞回，窄屏保持两列不退成单列大卡；首页与目录页的目录大卡保持不变
- **瀑布流图片参考式慢速淡入**：主图改用 `@keyframes slowFadeIn` 1.0s 播放一次——0→15% 以近正常亮度浮现并收模糊（blur 20px→8.8px），15→50% 保持全黑白缓升到 brightness(1.25) 的柔和辉光，50→100% 亮度与灰度同步缓降、完成灰度→全彩（暗调照片不被洗灰、黑白阶段保留）；缓动用 `linear`——`ease` 会逐段作用于每个关键帧区间、每帧末尾速度归零，多帧入场会读成一顿一顿，linear 让关键帧只塑形不制造停顿；显形用 animation 保证缓存命中的图片也能播放（此前 `display:none` 揭示同帧加 `is-loaded` 时 transition 无可比初始样式、会直出全彩）；动画结束后 JS 标记 `is-animated`、CSS 以 `.is-loaded:not(.is-animated)` 匹配动画——跨档换列/筛选重启会移动卡片节点，CSS 动画在节点移出再插入时从头播放，已显形过的图片不再重播黑白→辉光→彩色；LQIP 占位层同步 1.0s linear 退场；移除独立的 `--transition-image-color` 过渡（filter 完全由关键帧驱动），新增 `--transition-image-reveal` 时长 token

### Removed
- **instant.page 预取**：删除自托管脚本 `static/js/instantpage.min.js`（4.9 KB）与 `enableInstantPage` 配置及注入分支——站点长期关闭该功能（SPA 自行 fetch、SW NetworkFirst 使预取无法复用），删除后不再有未被引用的静态脚本随站点部署
- **管线旧构建残留**：删除 `tools/photo-pipeline/public/`（早期在管线目录误跑 Hugo 留下的输出，未入库，不随站点发布）

### Fixed
- **全项目审查修复**：`lcpPreload` 因 Hugo 参数键小写化而永不生效（改用小写键，实测配置生效）；分类页查找对空/未知 category 加守卫（不再生成错误胶囊或因拼写错误构建失败）；滑动回弹的 `transitionend` 按目标与属性过滤（不再抢切图收尾）；足迹地图窄屏断点改用 `BP_DESKTOP_MIN − 1`；`masonry` 档位读取统一走 `readLayoutTiers(true)`；`orientationchange` 订阅收敛到 `breakpoints.onOrientationChange`；主题按钮 FLIP 改用实测间距/汉堡宽度（不再重建 token 布局方程）；饱和度图不再保留 JS 本地阈值副本；轮播新增独立 `carouselQuality`（与 `ogQuality` 解耦）；模板内 HTML 注释全部改为 `{{/* */}}`
- **导航宽→窄切换残影**：跨断点进入窄屏时原会给导航文字播 0.6s 的滑出+淡出，与汉堡按钮的同长淡入叠加成半透明残影；改为抽屉式同步切换——文字整块向右滑出、在内容右缘（= 最右侧汉堡图标右缘）裁切且不改变透明度，汉堡与文字滑动**同时淡入/淡出**（不再延迟到文字消失后；窄→宽用绝对定位的汉堡在文字滑入时同步淡出，不占布局），明暗主题按钮同步平移；滑出期间 header-inner 临时裁切
- **关于页统计换列统一到 CSS 档位**：`about-stats.js` 不再用 `matchMedia`/网格宽度与 `FLIP_HYSTERESIS` 判列数，改读 `readLayoutTiers()`（与卡片网格/瀑布流同一档位源），并补 `orientationchange` 复核；`breakpoints.js` 移除不再使用的 `BP_CARD_GRID_3COL_MIN`，`flip.js` 移除 `FLIP_HYSTERESIS`
- **卡片网格列数在 iPad 旋转后可能错位**：`cards-flip.js` 原先用 `window.innerWidth` / 网格宽度与像素阈值判定列数，iPad Safari 旋转后这些值可能陈旧；改为只读 `--layout-tier` / `--layout-tier-exit`（与瀑布流同一档位源），并监听 `orientationchange` / `screen.orientation` 复核；初始列数在 769px 处与 CSS 媒体查询对齐，不再滞后约 32px
- **整页刷新回到顶部**：为 SPA 后退恢复把 `history.scrollRestoration` 设为 manual 后，浏览器原生的刷新恢复一并失效；现于 `pagehide` 把滚动位置按 path+search 存入 `sessionStorage`，刷新加载后等瀑布流 `masonry-ready` 建立完整高度再恢复，非 reload 导航不读取；等待期间用户主动操作则放弃恢复
- **SPA 后退/前进丢失滚动位置**：换页提交时固定 `scrollTo(0,0)`，浏览器返回访问过的页面也回到顶部；现按 path+search 记住离开时的位置，仅在后退/前进回到访问过的页面时恢复（点击链接进入新页面仍从顶部开始），并把 `history.scrollRestoration` 设为 manual，避免原生恢复与异步内容替换抢滚动；瀑布流页等 `masonry-ready` 建立完整页面高度后再滚，避免被两行占位高度钳住，等待期间用户主动滚动/操作则放弃恢复
- **同日作品未按拍摄时刻排序**：管线读取 EXIF 时只保留日期前 10 位、丢弃具体时刻，同日作品只能按 `photo.toml` 数组顺序（导入顺序）排；现保留完整时刻写入 `YYYY-MM-DD HH:MM:SS`（Hugo 只认带秒的 `HH:MM:SS` 与纯日期，规格里原写的 `HH:MM` 实际无法解析，已同步修正），排序链路按完整时刻降序、同秒再按数组索引，RSS 描述仍只展示日期；新增 `backfill_time.py` 从原图 EXIF 回填历史条目，读不到时刻或原图缺失时保持原值（time 是排序/展示必需字段，写空会让构建报错），已有作品同日顺序随之按实际拍摄时间恢复
- **订阅源补充发布后不更新**：原先按拍摄日期分组、`guid` 用日期、只取最近 `feedCount` 个拍摄日，补发旧日期作品（拍摄日已存在或早于窗口）不会产生新条目，订阅器永远收不到；改为每张作品一条、按发布时间倒序，`guid` 改用稳定的作品 `src`，链接指向该作品灯箱深链（`?p=` slug，各条目不再共用同一 URL）；`photo.toml` 新增 `published` 字段，管线新建条目时写入一次时间戳（重跑/`--force`/同名换图不变），旧条目缺失时回退拍摄时间；新增 `backfill_published.py` 按 `src` 首次出现的 git 提交时间一次性回填历史作品

## [0.23.0] — 2026-11-10

### Added
- **灯箱全屏闲置自动隐藏控件**：全屏模式下静置 3 秒（最后一次指针/触屏/键盘操作为起点）后，顶栏（照片编号/播放/全屏/关闭）、左右箭头与自动播放顶部进度条一起淡出、鼠标光标隐藏，只留主图；闲置期间顶栏与箭头设 inert 并移出焦点；鼠标移动/触屏点按/键盘操作立即淡入恢复并重新计时；只改透明度，不暂停、不重置自动播放计时（进度条隐藏期间动画照常推进，恢复时显示当前进度），闲置期间首次点按只唤回控件、不打断自动播放（滑动手势切图仍停止自动播放）；关闭淡出期间指针活动不再把已隐藏的顶栏/箭头唤醒（含 SPA 返回关闭）
- **灯箱觀鳥圖鑑**：照片带 `species` 或属于 `bird_series` 时，灯箱详情栏底部新增可折叠「觀鳥圖鑑」块（默认收起、开合状态跨切图保持、关闭灯箱复位）——按 `data/birds.toml` 显示目→科→屬→種（中文 + 拉丁学名）、分布區域、棲息地、習性與資料來源外链，物种名标题右侧显示保育等级标签（等级代码决定 i18n 文案与不同底色）；缺 `species`/无对应数据时展开显示「缺少鳥種圖鑑資料」空状态（同分析失败卡样式）；`photo.toml` 新增 `species` 字段并纳入管线白名单，构建期校验物种引用与字段完整性、bird_series 是否匹配真实系列、保育等级是否有 i18n 文案；灯箱壳内嵌鸟种 JSON，保育等级标签文案由注册表按唯一等级清单生成（shell/JS 不再硬编码六份 data-label，SCSS 等级名单收敛为 @each），照片卡片与灯箱壳共用注册表返回值；空 slot 保持详情区末子块居中规则，桌面展开按实际高度逐帧重判 is-fit（内容超高即切为可滚动）、收起复用图像分析的居中补偿（共享 helper：冻结 + transform 下滑 + 翻转残余补偿），开合不再整体跳变或把标题裁出视口；图鉴块随详情区其他块同步淡入，資料來源链接按鸟种缓存、同鸟种连切不重建且焦点保持，切换鸟种或非鸟照片时焦点落回对应链接或收起/关闭按钮；不含插图、观察记录与保护级别
- **觀鳥圖鑑可選顯示名稱**：`data/birds.toml` 新增可选 `display_name`，灯箱图鉴标题优先使用它；分类「種」仍使用 `name`，用于俗名与种名需要分别展示的物种；未填写时标题回落 `name`，其他鸟种行为不变
- **OSS 孤儿图片清单**：新增 `tools/photo-pipeline/list_orphan_photos.py`（只读），分页拉取 OSS `images/photos/` 对象并与 `photo.toml` 的 `src` 比对，列出远端存在但已不再被引用的对象及大小/更新时间；用于照片改名或从数据源移除后的残留核对，不执行删除
- **灯箱主图缩放**：顶栏新增放大镜按钮（默认 2× 居中，点击还原）；点击主图本身（触屏双击）同样在 2×/原始之间切换；图片区滚轮与触屏双指捏合在 1×–4× 间连续缩放（滚轮锚定光标、捏合锚定双指中点；窄屏 ≤1000px 滚轮仅在详情抽屉完全收起、即仅露标题/标签/地点日期且图片最大时启用，未收起时滚轮只驱动抽屉），放大后鼠标/单指拖动平移并钳制图片不露出空白；进入/退出用 0.35s transform 过渡，信息面板、缩略图条与左右箭头淡出但保留布局（图片越过原图片区绘制、由灯箱统一裁切），辉光层随主图同步缩放、始终环绕主图，不触发重排；缩放期间箭头/键盘/滑动/自动播放/缩略图切图一律禁用，Esc 先还原图片；全屏模式隐藏放大镜并禁用缩放（进入全屏时若在缩放则立即复位），全屏/自动播放按钮右移补位、顶栏不留空档；关闭灯箱立即复位缩放，面板隐藏态保留到淡出结束、下次首开摘除；图标走 `svg.toml`、标签走 i18n

### Changed
- **系列页文字与作品间距**：有正文的系列页，文字栏与作品瀑布流之间的间距由 2.5em 收为 1em
- **灯箱详情控件样式单源**：图像分析与觀鳥圖鑑的触发行、底部收起按钮、正文排版收敛为 base 共享 mixin（触发行/展开态/收起按钮/正文），两处不再逐条复制，后续调整不会静默漂移
- **灯箱详情区居中补偿单源**：图像分析的桌面收起居中补偿抽为 `lightbox-panel-comp.js`，观鸟图鉴收起复用同一套冻结/下滑/翻转残余补偿，行为不变
- **灯箱详情滚动条常显**：桌面原生细滚动条不再随滚动空闲隐藏；窄屏抽屉因手势模型隐藏原生滚动条，新增右侧常显且可点击/拖动的自定义滚动条（仅抽屉全开时显示/拖动；拖动前取消在途平滑滚底并遵守分析收起 inputHold；视觉与桌面一致：透明轨道、border 色滑块、悬停 muted；独立处理指针事件、不触发抽屉拖拽）；桌面滚动条的标准属性只对 Firefox 生效，Chrome 121+ 不再压掉 `::-webkit-scrollbar` 的 0.375em 宽度与悬停 muted；移除 `is-scrolling` 状态与滚动计时
- **顶栏菜单分区高亮**：顶层菜单项改为按 section 前缀保持高亮（足跡地区页等子页面不再丢失当前分区高亮），`/` 仍只精确匹配；`aria-current` 仅标记精确当前页，SPA 导航后的高亮逻辑同步
- **系列照片由数据推导**：系列详情页改为直接按 `photo.toml` 的 `series` 字段取图并按 `time` 降序展示（与全站瀑布流一致），移除 `content/series/*.md` 的 `photos` 文件名列表及其匹配/遗漏/重复校验；每个系列仍需恰好一张 `is_cover`，不再支持自定义系列内顺序；`photo-sorted.html` 同步移除 `order` 参数
- **足迹点迹核心点缩小**：照片点迹的中心实心点半径由 2.5 缩为 2，外圈光晕保持原大小
- **最窄档位正方形分行**：正方形（1:1）只与竖构图并排，与横构图或另一张正方形分行，避免并排行高被压得过小、整体不协调
- **瀑布流加载态黑白占位**：LQIP 改由 `.photo-wrapper::before` 独立伪元素承载并 `grayscale(1)` 转黑白，加载期间显示黑白低清模糊块；主图加载完成（`is-loaded`）后以 0.6s 柔和显形，再由主图自身用 1.4s 平滑曲线从全灰/压暗过渡到全彩（起点与黑白 LQIP 同色阶，避免一出现就带色），占位层同步 0.6s 退场（慢速单层彩色化，避免双图长时间叠影；不做缩放）
- **动画参数收编为语义 token**：新增 `--ease-standard/soft/expo/spring/chart` 与 `--transition-fast/fade/layout/reveal/reveal-fast/image-color/page/chart`，替换 0.2/0.3/0.35/0.4/0.45/0.6/1.4s 等重复值和重复 `cubic-bezier`；近似档位合并统一取较长值（0.25→0.3、0.35→0.4、0.45→0.6，spring 统一 0.5s）；灯箱/SPA 换页/轮播/移动导航的 JS 内联过渡与 FLIP 同步引用同一组，`--transition-35` 并入 `--transition-layout`；轮播标题 1.2s、统计/加载 0.8s、灯箱背景板 0.75s、瀑布流重启行淡出 0.12s 及进度条/自动播放动态时长保留为特例
- **灯箱切图详情过渡**：切图时详情文字直接更新、不整块淡出；分类/系列胶囊按类型复用——分类值变化原位更新，只有系列标签有↔无才淡入/淡出（旧实现把分类值变化也当退场标签，会短暂出现新旧分类同时可见）；觀鳥圖鑑与描述/故事块按有无用内层 grid 0fr↔1fr + opacity 展开/收起，隐藏态 inert/aria-hidden；宽屏详情居中随这些块高度连续移动，不再瞬跳
- **JS 共享工具拆分**：`utils.js` 的断点常量拆到 `breakpoints.js`（`BP_DESKTOP_MIN` / `BP_CARD_GRID_3COL_MIN` / `BP_LIGHTBOX_NARROW`），FLIP 常量与四件套拆到 `flip.js`（`FLIP_DURATION/EASE/TRANSITION/HYSTERESIS` + `clearFlipInline` / `recordFlipRects` / `resetFlipFinish` / `scheduleFlipFinish`）；9 个引用模块改为直接 import，不设 re-export；`utils.js` 保留 prefersReducedMotion、图片、缓动、URL、i18n、锚定/层栈；纯移动无行为变化
- **灯箱切换异步生命周期单源**：`lightbox-switch.js` 的 6 个在途槽位（切图 load/error、滑出/滑入 transitionend、缩放摘锁、首开 load、展示源升级）收编为 `lightbox-lifecycle.js` 的命名组；`begin()` 经 AbortController + epoch 一次作废上一轮并清理定时器，新增异步只需 `listen/after` 注册，不再维护槽位/clear 列表；open/close 共用 begin，全尺寸预载的打开代次改由 lifecycle epoch 校验
- **瀑布流初始化前两行占位**：masonry 未就绪时给网格加 `is-masonry-pending`，按档位用 `aspect-ratio` 预留两行 3:2 照片高度（4/3/2/1 列 → 3/1、9/4、3/2、3/4），避免空网格把「其他系列/分類」标题顶进视口；masonry-ready 或 4s 兜底后移除标记；不隐藏 `page-others`，其懒加载/淡入效果保持原样
- **瀑布流跨档 FLIP 量测顺序**：`flipRebuild` 原先在同一循环内逐项「读 Last 矩形 → 写 Invert」交错，现拆为两趟（先量测全部、再统一写入），避免重排期间逐项重复样式计算；布局与动画值等价
- **灯箱背景与主图异步切换**：背景层不再在滑出开始就切到下一张，改由主图就绪状态驱动——主图未就绪时旧背景先淡到黑、不创建/加载新背景层，主图就绪滑入时才加载新背景并从黑淡入；主图已就绪时旧背景与新背景在主图滑入同刻交叉淡化（交接起点由滑出开始后移至换图时刻），背景不再先于主图显示下一张

### Removed
- **系列页氛围粒子**：删除系列页 SVG 粒子背景（落叶/鞭炮/浮尘）及 `series-ambient.js`、`entries/series.js`、`_series-ambient.scss`，移除 `--z-ambient`、`--color-particle` 与系列 front matter 的 `theme` 键；系列页恢复为纯内容背景

### Fixed
- **窄屏导航子菜单收起跳动**：移动端子导航展开态残留桌面 0.5em 悬浮间距，收起时该间距先瞬间归零，子菜单先向上跳一下才开始折叠；移动端展开态将 margin-top 归零，收起只由 max-height 过渡
- **系列页无正文时图片上方空白**：正文为空的系列页不再输出空的文字栏，图片上方不再多出一行空白
- **图像分析/观鸟图鉴开合滚动锚定**：窄屏开合时锚定触发行顶部（展开）或折叠容器底边（收起），逐帧补偿详情区 `scrollTop`，按钮位置尽量不变；切图、隐藏块、跨断点或用户指针/键盘/滚轮输入立即取消，同一时间仅允许一个锚定；滚到详情区上/下尽头即停止、随内容整体移动；`overflow-anchor: none` 仅窄屏生效、桌面保留原生滚动锚定，不再主动回顶
- **收起图像分析瞬时空档**：分析区透明度淡出与高度收起改为同长（0.6s），收起过程中内容不会提前消失，图像分析按钮与观鸟图鉴按钮之间不再出现短暂空白
- **SPA 导航关闭灯箱**：核心 bundle 与按需加载的灯箱入口各自打包 `lightbox-bridge`，模块级关闭函数在两个包中互不相通——SPA 返回时灯箱不关闭、悬在新页面上；桥改为在 window 注册关闭函数
- **灯箱全屏主图停留在窄版**：窄屏窗口打开灯箱（主图用降档宽度）后进入全屏，当前照片的展示源保持打开时的窄版，显示尺寸又被自然尺寸封顶、无法随全屏铺满，而辉光层按容器铺满——形成「辉光全屏、主图仍小」的错位；视口跨过窄屏断点（进入全屏/拉宽窗口/旋转屏幕）时自动升级为全宽大图（只升不降，解码期间保留旧像素、失败回退窄版），首开/切图/缩放浮现的赋值均按赋值时断点求值，加载期间跨断点也会在就绪后补升级
- **SPA 同页锚点导航被重置**：点击页内目录/跳转锚点触发 fragment navigation 的 `popstate`，旧逻辑按 SPA 导航重新 fetch 主内容并 `scrollTo(0,0)`，把原生锚点滚动重置回顶部；现仅当目标带 hash 且与已渲染内容同 path/search 时放行给浏览器，筛选参数的 back/forward 仍走 SPA 重新应用
- **照片管线焦距改用 35mm 等效**：EXIF 读取优先 `FocalLengthIn35mmFilm`（41989），缺失、为 0 或非法时回退 `FocalLength`；手机照片不再把物理焦距（如 4mm）写入 `focus`，后续新增/换图照片按 35mm 等效展示；现有手动修正的 `photo.toml` 数据不变
- **同名换图后宽高未刷新**：管线原先在批量处理前预读旧输出图尺寸，源图更换比例后重新处理，仍把旧宽高写回 `photo.toml`；现改为处理完成后与 `hash` 一并从输出图刷新宽高，重新处理/跳过/新增条目统一覆盖（2026-11-05）
- **返回顶部忽略减弱动态**：返回顶部按钮固定走 `behavior: smooth`，CSS 全局兜底管不到 JS 的平滑滚动；现按 `prefersReducedMotion()` 改用 `auto`，减弱动态偏好下瞬时回顶
- **指针捕获兜底**：抽屉拖拽与滑动接管的 `setPointerCapture` 加 try/catch——指针已释放或合成事件下不再抛未捕获异常（真实指针捕获行为不变）
- **断点切换后缩放面板淡入淡出失效**：跨断点时的面板/图片区入场动画使用 `animation-fill-mode: both`，动画类常驻后动画值持续覆盖面板的 `opacity`（`is-zoom-panel-hidden` 的 0 被压成 1），之后缩放时信息面板不再淡出/淡入；入场动画结束即按定时器摘除动画类，缩放进入时也直接摘除在途动画类；缩放期间面板仅 `visibility:hidden`、布局有效，缩放中跳过 window resize 的逐次重测（入场动画也跳过），退出缩放时统一 `refreshLayout`/`refreshFit`，窄/宽布局与 `is-fit` 立即正确
- **过渡收尾兜底**：多处 `transitionend` 收尾在过渡被取消/全局压制时无事件可等，补超时兜底与状态复位——
  - SPA 换页关闭移动菜单不再另建一套 transition/transitionend 收尾，改由 mobile-nav 的 `toggleMenu` 统一处理（过渡、子导航重置、header menu-open 同步），双 owner 在重开窗口内互清在途过渡的问题随之消除
  - 灯箱滑入/滑出收尾增加 400ms 超时（注册在 lifecycle 同名组，切图/关闭统一作废），不监听 transitioncancel（迟到事件会误伤新过渡）
  - 切图动画/主图加载中禁止滑动接管（接管会取消 `swapIn`，而 `open()` 已提交索引/URL/计数），滑入被接管导致的辉光缺失、自动播放 loading 卡死与展示源升级补不上随之消除

## [0.22.0] — 2026-11-01

### Added
- **照片管线全量重跑开关**：`run.py --force` 忽略 `source_hash` 增量检测、重新处理全部照片；图像分析仍按源图变化/缺失/版本惰性判定，不因仅重出水印而无谓重算
- **全部作品年份筛选合并档**：新增顶层 `params.yearMergeBefore` 配置（早于此年份的年份合并为一档，如 2024 → 「2024 前」，覆盖 2023 及更早；0/缺省不合并）——年份筛选把旧年份合成一个按钮（data-value `before-<分界年>`，URL `?y=before-2024`），点击按卡片 `data-year` 数值区间匹配，不再逐年列出稀疏年份
- **瀑布流整页容器 + 渐进加载**：网格初始化即按整组行计划撑满完整页面高度，滚动条从一开始就能直达底部；首屏只揭示可见窗口内的行（不额外预载），由串行队列一次建立一行（图片请求与入场都逐行，行间按每张 60ms 连续接续、无额外停顿）；刷新恢复滚动位置时只揭示当前视口行并逐行建立；之后正常下拉在下一行至少 `rowLoadRatio` 比例（默认 0.75）进入视口后才逐行补载；行容器绝对定位、未渲染卡片留在隐藏池（无 src、不请求图片），拖到未渲染区域只补视口内的行并逐行建立；已渲染行保留（滚回不闪）；筛选重启先揭示当前视口行再交回逐行补载，`?p=` 深链直接渲染目标行后打开；筛选/重置按服务器原始顺序排序（原始顺序基准在首屏行创建前捕获）；resize 同档位冻结缩放、跨档位重排整组行并按视口锚点补偿滚动（不做 FLIP）；bundle 初始化失败看门狗拆掉绝对定位行容器后恢复兜底网格；全部瀑布流页面（全部作品/分类/精选/足迹地区/系列）统一使用
- **灯箱浏览当前页面全部照片**：左右箭头/滑动切图原只覆盖网格已渲染的照片（未渲染卡片无 src、收集时跳过），无法看全当前页面——集合改按网格行计划（当前筛选结果、时间顺序）生成，未渲染卡片直接读取模板写入的 `data-full-src` / `data-src` / 宽高与元信息；翻页不触碰网格 DOM、不触发任何行渲染，关闭后页面停留在打开前的滚动与已渲染状态；筛选时只在当前筛选集合内循环；集合缓存改按网格身份与行计划代次/引用失效，翻页不再逐次重扫 DOM；照片 URL（`?p=`）与分析数据预取行为不变
- **灯箱自动播放**：灯箱顶栏新增播放/暂停按钮（与关闭同行；play/pause 图标走 `svg.toml`，切换时交叉淡入淡出 + 缩放旋转（弹簧），标签走 i18n，`aria-pressed` 同步），默认关闭；灯箱最顶部新增时间进度条，按自动播放间隔从左到右填充、切图重置、暂停/停止隐藏（与 SPA 加载条同款细条）；主图未完全加载时不计时——加载期间进度条隐藏，主图全尺寸图片加载完成（失败按就绪继续，避免自动播放永久停摆）后才开始当前图片的完整间隔；用户点播放后按新增 `params.lightboxAutoplay`（默认 5000ms）自动切换，末张回绕到第一张循环；悬停不暂停，任意手动操作（箭头/键盘/滑动/缩略图/抽屉或分析；播放、全屏按钮除外）立即停止；页面隐藏暂停计时、回前台恢复；集合 ≤1 张、间隔 0 或 `prefers-reduced-motion` 时隐藏按钮；关闭灯箱停止并复位，状态不跨打开保留
- **灯箱照片编号**：灯箱左上角新增当前照片编号（`001 / 050`，当前/总数均补零到三位，总数按当前页面/筛选后的灯箱集合计算），与播放/关闭按钮同一垂直中线；随打开、箭头/键盘/滑动/缩略图条/深链切换同步更新，关闭清空；可见文本与 aria-label 均走 i18n 格式串（模板传哨兵占位、JS 只替换数值）；顶栏播放/关闭按钮顺带改为按自身高度真正垂直居中（button 不继承 topbar 字号，原 `top: 0.5em` 偏上约 5px）
- **灯箱真全屏**：顶栏新增全屏按钮（播放按钮右侧、关闭按钮左侧；展开/收拢图标两态交叉淡入 + 缩放、标签走 i18n、`aria-pressed` 同步）；经浏览器 Fullscreen API 让灯箱元素进入真全屏（隐藏浏览器 chrome），同时隐藏底部缩略图条与信息面板、`--lightbox-strip-h` 归零，主图占满内容区居中（桌面左右对称留出箭头列），顶栏编号/按钮与左右箭头保留；切图保持全屏，按 Esc/系统退出或再点按钮时经 `fullscreenchange` 同步恢复面板、重算抽屉布局并把缩略图条当前项滚回中央；API 不可用/被拒（iPhone Safari 等）降级为纯沉浸布局；关闭灯箱退出浏览器全屏，沉浸布局保留到关闭动画结束、下次首开前复位；进入/退出全屏不停止自动播放
- **灯箱底部缩略图条**：灯箱底部新增全宽横向 strip track，按当前页面集合（含未渲染行）构建——等高缩略图按各自宽高比排列、原生横向滚动；当前项 accent 描边 + 外环、其余降透明，随左右箭头/键盘/滑动/点击同步并自动滚入轨道中央；点击缩略图走同一切换管线（滑入动画、`?p=`、分析预取）；缩略图走新增的 `[params.imageSizes].strip`（默认 240）小图、lazy 加载并保留内容哈希（条内小图不套全局 lazy 模糊渐显，避免小尺寸下呈蒙层感，直接清晰显示）；桌面端条为内容区底部的透明覆盖层（不占 flex 行高）：图片区/面板底部预留条高，图片区与辉光继续延伸到条背后，条不新增背景、直接浮在毛玻璃背景上（不改辉光层）；箭头定位容器始终位于页面高度中线（窄屏条在内容区之外，以负条高补回）；窄屏条位于底部抽屉下方，抽屉半屏上限扣除条高以保持图片区约半屏，条内横向滚轮/触摸与抽屉手势隔离；集合只有 1 张时隐藏条与箭头；左右箭头改为在页面高度中线垂直居中（不再扣除条高）
- **灯箱骨架与页面级 JS 按需加载**：灯箱骨架移至独立 `/lightbox-shell/` 页面（`noindex`、不生成 sitemap），页面 HTML 不再内联约 19KB 灯箱 DOM；首次点击作品或 `?p=` 深链时才 fetch 骨架并注入，同时动态加载灯箱入口（首次打开前不下载灯箱 JS）。`main.js` 只保留全站模块，瀑布流/地图/轮播/系列粒子/关于统计/灯箱按页面或首次打开拆为独立入口（生产指纹 IIFE），跨页复用缓存；骨架与入口加载失败可重试，SPA 换页保留已注入的灯箱骨架；SPA 入口异步加载期间先按住瀑布流卡片（避免无 src 卡片铺开闪现），入口失败/挂起 4s 走兜底放出卡片并补 src；分类/系列卡片揭示保留在核心 bundle（不能只挂在首页轮播入口，否则分类目录/系列列表的卡片不显示却仍可点击）

### Changed
- **字体外链收敛为自建字体库**：移除思源宋体（Noto Serif TC）与 Google Fonts/loli 镜像外链，标题字族改用与正文同族的 I.MingCP（仅 400 字重，600/700 由浏览器合成粗体）；统一 `fonts.min.css` 改为分别加载 `imingcp.min.css` 与 `lxgwwenkaitc.min.css`，不再连带引入未使用的 JetBrains Mono / Amstelvar；`site-fonts.html` 的缺省回退同步改为自建字体库，杜绝回落到 Google/loli
- **轮播响应式图片与邻居空闲预取**：新增 `[params.imageSizes].carouselWidths`（默认 640/960/1280/1920）与共享 `carousel-srcset` partial；首图输出 `srcset` + `sizes=100vw`，hero preload 同步 `imagesrcset`/`imagesizes`；其余 slide 用 `data-src`/`data-srcset`，左右邻居从立即预载改为 `requestIdleCallback` 空闲预取（1.5s 兜底），首屏不再同时拉 3 张 1920 图；AVIF 兜底同时改写 `srcset`，避免分片候选全部失效
- **列表首行 LCP 预载**：新增 `[params.grid].lcpPreload`（默认 4），前 N 张卡片的 `img` 在 HTML 中直接写 `src`（仍保留 `data-src` 供灯箱集合/懒载），首张 `fetchpriority="high"`、全部 `decoding="async"`；preload scanner 不再等 defer bundle 执行才看到首图，`0` 关闭
- **关闭 instant.page**：SPA 已拦截点击自行 fetch，且 Service Worker 对 HTML 走 NetworkFirst，instant.page 的悬停预取不会被 SPA 复用——关闭后不再加载脚本与重复整页请求；开关保留以便未来 SPA 自带悬停预取后重新评估
- **足迹地图并行加载与 SWR**：三份几何 JSON 由串行 await 改为 `Promise.allSettled` 并行拉取（总等待 = 最慢一份，失败图层分别降级）；Service Worker 把 `/maps/` 加入 SWR 分支，回访直接出缓存、后台刷新，避免重复下载约 580KB 几何数据
- **SPA 主内容替换改为节点导入**：`page-transition.js` 不再 `main.innerHTML = newMain.innerHTML`；解析后的 `.main-content` 保留 `application/json` / `application/ld+json` 数据脚本（足迹地图数据、JSON-LD），移除可执行脚本与内联 `on*` 事件属性，再用 `document.importNode` + `replaceChildren` 导入。避免同源 HTML 再序列化成为注入 sink；可执行脚本由 `initPageModules` 统一初始化。初始首屏仍保留轮播 AVIF 内联兜底，SPA 换页后由常驻 `avif-fallback.js` 接管
- **Hugo 标准版 + Dart Sass**：`site-style.html` 显式 `transpiler: dartsass`，CI 从 extended 改为标准版并安装 Dart Sass 1.107.0 **独立版**（npm 纯 JS 构建缺少 Hugo dartsass 所需的 embedded 协议，会报 EOF）；LibSass 与 Dart Sass 产物对比为格式/规则拆分差异（前导零、`@media` 空格、属性选择器引号、`transparent`/`rgba(0,0,0,0)`、`@extend` 拆规则），样式值等价；SCSS 模块由 `@import` 迁移为 `@use`（base 共享模块 `as *`），`unquote` 改 `string.unquote`，构建无弃用警告
- **SPA 页面切换改为先 fetch + 淡出淡入**：导航先取新页面、旧页面保持可见、进度条即时推进，内容就绪后再淡出 → 替换 → 淡入；去掉 fetch 前 `sleep(150)` 与手工淡入定时器，`transitionend` + 超时兜底；`navSeq` 作废被取代的旧导航
- **关于页拍摄档案年度走势合并档**：配置由 `params.aboutStats.yearMergeBefore` 上收至顶层 `params.yearMergeBefore`（与年份筛选共用同一分界年），合并档标签由 `~2023` 改为 `2024 前`（表示早于 2024，即 2023 及更早）
- **瀑布流跨档位换行恢复 FLIP 动画**：整页容器渐进加载改造后，宽度跨档位（每行张数变化）重建行计划为瞬时重排，换行失去过渡——改为重建前后记录视口内已渲染卡片的旧矩形，重排与锚点滚动补偿完成后用 FLIP（0.35s 标准缓出，与全站一致）过渡到新位置；新进入视口的卡片按旧行计划矩形参与 FLIP（从原布局位置移入，而非淡入浮现）；重建前可见、重排后落入视口外的卡片临时渲染其新行参与 FLIP，动画结束后收回隐藏池；同档位拖拽保持实时冻结缩放、不动画；`prefers-reduced-motion` 跳过全部动画
- **列表页 JSON-LD 瘦身**：结构化数据不再输出 EXIF 明细，每张照片只保留名称/描述/日期/地点/关键词/作者；新增 `params.jsonldPhotoLimit` 控制最多输出条数（默认 24，0 = 不限），`numberOfItems` 仍为真实总数——全部作品页 JSON-LD 由约 41.5KB 降至约 5.5KB
- **展示文本 i18n 格式串单源**：EXIF 单位与缺失占位、灯箱编号、缩略图 aria-label、影调占比行与分隔符、足迹地区 aria-label、RSS 条目行改由 i18n 格式串 + 统一 `fillTemplate` 填充；删除 JS 内 `mm`/`f/`/`ISO`/`s`/`N/A` 等硬编码与 `data-key-names` 重复文案
- **足迹地图经纬线不再拦截指针**：`.fm-grid` 设 `pointer-events: none`，虚线不再截走省/国区块的悬停与点击
- **几何/动画口径收敛**：masonry 行内宽度分配抽为 `rowCellWidth` / `rowCellAbsorbs`（`applyRows` 与 `itemRectInPlan` 共用，跨档 FLIP 起点不再另算一套取整）；`page-transition` 淡出/淡入共用单次 opacity 过渡收尾；about-stats / footprint-map 的 FLIP 共用 `FLIP_DURATION` / `FLIP_EASE` 与收尾槽位；灯箱三处 CDN 宽度正则收敛为 `replaceImageWidth` / `imageWidth`，窄屏主图宽度改由 `params.imageSizes.lightboxNarrow` 配置（默认 1280）

### Removed
- **无限滚动模块与状态标记**：删除 `infinite-scroll.js`、网格 `data-infinite-scroll` 标记、`#masonry-status` 读屏状态及 `no_more_photos` 文案；`[params.grid]` 保留 `rowLoadRatio` 供渐进加载配置，改由 masonry 读取
- **无消费者样式与死 API**：删除 `.visually-hidden`、`--color-header-bg`、`--z-base`、`hamburger-in` 关键帧（汉堡按钮淡入复用全局 `fadeIn`）、`isGestureActive`/`isPlaying` 无调用 API 与 `revealUpToItem` 的无效重试循环

### Fixed
- **SPA 换页同步 head 元数据**：导航只替换 `.main-content` 时 canonical/OG/Twitter/description/RSS alternate 会停留在首屏页面——`page-transition` 从新页面 head 同步这些页面级标签（字体/样式/站点级 JSON-LD 不动），分享与带 JS 的爬虫不再拿旧页元数据
- **OG 回退与 section RSS**：无 cover 的首页/全部作品/系列/足迹/关于回退最新精选（无则最新作品）生成 OG/Twitter 图片；`[outputs].section` 改为仅 HTML，只保留首页 `/index.xml`，不再生成空的 section feed 与 `rel=alternate`
- **系列页构建期校验**：photo.toml 中属于某系列但未列入 front matter `photos` 的照片、重复列表项、`is_cover` 不等于 1 张均 errorf；`series-url` 找不到同名内容页也 errorf，不再回退 urlize 死链
- **模板去重与地点 slug**：全部作品/分类页空集合守卫改用 `$gridPhotos`（此前仅封面集合在“只有系列内页”时误判为空）；地点 slug 直接取注册表，删除适配器 errorf 后已不可达的 urlize 回退
- **配置与文档漂移**：`baseFontSize` 由 `html { font-size: var(--base-font-size) }` 消费（此前只写变量）；theme.toml 最低 Hugo 0.80→0.139；CLAUDE/README 的 CI 版本 0.164→0.169；照片卡片元信息规格改为实际悬停标题 + 逐字段 data-*（移除 data-exif）
- **同名换图同步 EXIF/time**：源图内容真正变化并成功重出后，同步更新 focus/iso/aperture/shutter/time/camera/lens；手动字段（alt/category/place/address/location/description/series/is_cover/featured）保留；EXIF 只在需要处理/新条目时读取，跳过照片不再逐张打开原图
- **处理失败不落新条目**：新照片 `process_image` 抛错时不再无条件写入 photo.toml（此前留下空宽高、无 hash/source_hash、src 指向未上传 CDN 的 404 条目）；只有输出存在且处理成功/本就跳过才建条目
- **photo.toml 未知字段与不支持语法 fail-fast**：解析器严格匹配双引号字符串/布尔/数字整行，单引号/数组/缩进未知语法直接报错；全量重写前检查 FIELDS/CONDITIONAL_FIELDS 白名单，未登记字段拒绝写盘（避免静默丢数据）；重复 src 同样拒绝
- **影调三段占比合计 100%**：`_analyze_tone` 把取整余数并入最大档（与饱和度同口径）；`ANALYSIS_VERSION` 升到 v5，85 份静态分析 JSON 同步升 v5 并修正 24 份 99/101 的结果
- **工具链复用与编码**：新增 `compat.py` 统一 Windows stdout UTF-8 / 原子写 / JS 取整；download_font、backfill-dimensions 补 Windows 编码，backfill-dimensions 对中文文件名做 URL 编码；photo-pipeline README 修正缺配置回退、OSS 补传、分析体积约 8KB 等漂移
- **关于页小数快门**：无 `/` 的快门值改用 float 比较，1.3s/2.5s 等长曝光不再被 int 截断归错档
- **瀑布流视口高度变化补行**：`relayout` 在宽度与档位均未变时仍调用 `updateRowsOnScroll`——全屏/F11/拖高窗口新露出的行立即补载，不再必须再滚动一次
- **档位信号收编 CSS**：新增 `--layout-tier-exit`（已越过的最高出口档位）；masonry 移除 `TIER_ENTER`/`TIER_EXIT` 数组与 matchMedia 滞回，升/降档只读 `--layout-tier`/`--layout-tier-exit`；旋转后重排改由 `orientationchange`/`screen.orientation` 触发，替代可能陈旧的 matchMedia 边界监听
- **筛选居中 / 同 URL / 导航监听**：筛选胶囊改用矩形相对位置 + 当前 scrollLeft 居中（不再依赖 offsetLeft/offsetParent）；同地址链接拦截但不导航（不再 pushState 重复历史、重新 fetch/替换并滚顶）；nav-dropdown 的 pointermove/focusin 待命监听共用 AbortController，任一触发即摘除另一个，跨断点不再累积
- **灯箱全屏退出**：全屏中跨到宽屏后退出时，`refreshLayout` 清掉窄屏内联 `max-height`/`opacity`/`transition`/`overflow`，恢复桌面面板（此前被旧窄屏高度裁切且不可滚动）
- **灯箱焦点与收起抽屉**：模态 `inert` 覆盖 body 直属的 `.skip-link` 与 `#back-to-top`（skip-link 的 z-index 高于灯箱，此前可把焦点带出模态并画在灯箱之上）；窄屏收起抽屉时除地点/日期简行与分析容器（自身管理 inert）外，其余详情子块设 inert，被裁掉的分析触发行不再进入 Tab 序或改写 `scrollTop`
- **灯箱切图收尾**：swipe 接管旧图滑出后回弹恢复主图 opacity（此前未达阈值松手会整块透明）；切图后重测抽屉头部/简行高度，避免面板总高按上一张计算；辉光层上限 2、背景层上限 3，快速连切不再随次数累积；瀑布流 FLIP 收尾移除 `transitioncancel` 监听，改为起播后 `FLIP_DURATION + 50ms` 定时兜底，避免旧过渡的取消事件清掉新过渡
- **灯箱普通视图内容进入顶栏**：普通视图主图上缘与宽屏右侧信息栏可伸入 4em 高的顶栏覆盖区——图片区顶部留白与宽屏面板顶部留白均改为 4em（= 顶栏高度），主图与信息栏均不再进入顶栏；真全屏模式保持原样（1em，不受顶栏留白限制）
- **宽屏信息栏底部与照片未对齐**：面板桌面底部留白原为 `2em + 缩略图条高`，比图片区的 `1em + 条高` 多 1em——改为与图片区一致，展开后信息栏内容底边与照片底边齐平（顶部同为 4em）
- **灯箱滚动锁失效**：`html` 的 `overflow-x: clip` 使 body 的 `overflow: hidden` 不再向视口传播——灯箱打开时页面仍可用滚轮上下滚动、右侧经典滚动条仍露在灯箱外；滚动锁改挂根元素（打开锁 `documentElement`、关闭恢复），滚动条随灯箱隐藏、灯箱覆盖满视口，开合前后滚动位置保持
- **系列/分类详情页「其他」分隔线间距对齐**：分隔线上方缺页脚横线那一段间距，导致瀑布流到横线比全部作品/足迹地区页短约 27px——给 `.page-others` 补 `margin-top: 1.7em`（页脚 margin-top 2em 按其 0.85em 字号折算），横线下方内容位置不变
- **快门分布档位标签统一为区间**：中间四档原用 `1/500s`、`1/250s`、`1/125s`、`1/60s` 单值代表，实际按分母区间归档（如 `1/250s` 档包含 1/250–1/400 等），且 `1/30s–1s` 与代码的 `<1/60s` 不符——统一改为 `≤1/1000s`、`1/1000–1/500s`、`1/500–1/250s`、`1/250–1/125s`、`1/125–1/60s`、`1/60–1s`、`>1s`（1s 归 `1/60–1s`）；标签列由 5.5em 放宽至 7.5em，完整显示区间
- **焦距分布档位改为标准焦段**：原 `≤16`/`17–28`/`29–50`/`51–85`/`86–199`/`≥200` 中 `86–199` 过宽——按 `17–28`、`28–50`、`50–85`、`85–120`、`120–200`、`>200` 六档显示（`≤16` 档保留、当前无照片不显示）；28/50/85/120/200 边界归前一档（200 归 `120–200`），上界用 `>`，与快门/光圈/ISO 的相邻档边界写法一致
- **拍摄档案光圈 / ISO 开放端改 `>`**：`≥f/11`、`≥1600` 改为 `>f/11`、`>1600`；边界值 f/11、ISO 1600 本就在前一档（`f/8–11`、`800–1600`），标签与代码归档一致
- **RSS 日期格式改为 RFC 822**：`index.rss.xml` 的 `pubDate` / `lastBuildDate` 原用本地化 `time.Format`，线上输出「週六, 24 2026 …」（缺月份、中文星期）——订阅器按 RFC 822 解析会丢弃或不刷新新条目；改用 Go `.Format`（`time.AsTime` 转换后），输出 `Sat, 24 Oct 2026 …`，条目内容与分组不变
- **水印黑白判断区域改为文字实际区域**：原按整条底部 100px 全宽平均亮度选黑白，照片左右暗、水印所在中间亮时会误选白字、对比不足——改为按水印文字实际渲染 bbox 的平均亮度判断；文字位置/字号/透明度不变
- **分析常量生成固定 LF**：`write_js_meta` 在 Windows 文本模式默认 CRLF，管线每次运行都会让 `analysis-meta.js` 出现仅行尾差异——写入时指定 `newline="\n"`，内容不变
- **管线写盘与上传顺序加固**：输出 JPEG 与 `photo.toml` 改临时文件 + `os.replace` 原子写、TOML 固定 LF；改为 OSS 上传成功后才写 `photo.toml`，上传失败保留旧数据；新增条目打印手填字段提醒
- **灯箱窄屏抽屉箭头方向**：向下箭头展开抽屉后（内容略高于可视区）箭头仍朝下，或分析区展开后箭头未恢复朝下——抽屉展开/内容高度变化后重判触底状态（ResizeObserver + 滚动监听）；点向下箭头会展开抽屉并同时开始滚到内容底部（原生平滑滚动；信息栏到上限处不再停顿，长内容/分析图表展开时也不卡顿），只有绝对触底才翻转为返回顶部；已全开但未触底时点击继续滚到底部；收起图像分析期间保持原箭头方向——收尾只认分析容器自身的 max-height 过渡（子元素 color 过渡的取消事件会冒泡，容器起点重设还会产生 elapsed=0 的取消并立即重启，两者都曾让收尾提前约 0.6s 执行、输入挂起提前解除；后者与监听时序相关，表现为首次点击碰不到、再次操作才出现），内容收缩＋回顶途中不出现「先翻下、收起完再翻上」的跳变，收起完成后统一重判；箭头标签同步为 展開詳情 / 查看其餘詳情 / 返回頂部
- **系列页尘土粒子 resize 累积**：`adjustDustCount` 淘汰粒子时只从数组删除、未摘除对应 SVG 节点，反复变窄/变宽后孤儿 circle 持续累积（实测 1400→800→1400→600→1400→1000→1400 为 58/58/83/83/111/111/128）——淘汰时同步移除节点，新增只补差额、保留粒子不重挂；修复后计数随实际 SVG 宽度稳定为目标值（实测 58/33/58/30/58/41/58，1000 视口含滚动条）
- **瀑布流末行留白判定**：真正的末行原一律按参考行高 H 封顶、左对齐，右侧余量即使连最窄的一张照片（含一个间距）都放不下也照样留空——改为按当前宽度估算末行：≥2 张时以常规行的最小实际行高为基准，铺满后行高超过其 1.1 倍则放弃放大、保持最小行高左对齐；未超过时才按最小行高检查右侧余量，连最窄照片（宽高比 × 最小行高 + 边框 + 间距）都放不下才按自然高度放大铺满（末张吸收取整余量）；单张末行仍按参考行高 H 左对齐留白；判定随窗口宽度与筛选后集合实时重算（2026-11-01 用户裁定）

## [0.21.0] — 2026-10-28

### Added
- **瀑布流照片模糊占位渐显（LQIP）**：慢网下卡片先显暗色空框、图片到位后直接弹出，缺少过渡——为每张卡片注入一张 OSS 端生成的低清占位图（`w_64` WebP、服务端烘焙高斯模糊、约 0.2KB，带照片内容哈希随换图更新），铺在 `.photo-wrapper` 底层；主图加载完成（`is-loaded`）后以 0.6s 透明度过渡淡入覆盖，形成模糊到清晰的渐显。占位图仅在行揭示、卡片进入渲染时请求（`display:none` 的隐藏作品不预取），浏览端不叠 CSS filter（每行仅 1–6 张并发，避免低端机栅格化尖峰）；`prefers-reduced-motion` 下过渡由全局兜底归零；尺寸/质量/模糊半径经 `[params.imageSizes]` 的 `placeholder` / `placeholderQuality` / `placeholderBlur` 调整；无 CDN 或照片 `src` 为绝对 URL 时不生成占位（`img-url` 对绝对 URL 原样返回，占位会退化成全尺寸原图）
- **照片 URL 内容哈希（换图即失效缓存）**：
  - 管线对输出图计算内容 MD5 前 8 位写入 `photo.toml` 的 `hash` 字段（`src` 与 OSS 对象路径不变，已有条目一次性回填）；`img-url` 在 `x-oss-process` 后追加 `v=<hash>` 查询参数，无处理参数时单独成查询串
  - 瀑布流缩略图/灯箱大图、首页轮播与首图预载、分类/系列封面及 OG/Twitter 图全部带版本号；front matter 的封面路径经照片数据反查哈希；无 `hash` 的条目 URL 保持原样
  - 灯箱分析结果 JSON 同样带内容版本（`?v=<照片 hash>-<schema 版本>`）：换图或分析算法升级立即换 URL；SW 对 `/analysis/` 的缓存键保留查询串、新版本不再命中旧条目，同版本回看仍走 SWR
  - 新上传对象写入 `Cache-Control: public, max-age=31536000, immutable`——URL 随图片内容变化，可放心长缓存；解决同名换图后旧图长期驻留浏览器缓存的问题

### Changed
- **足迹地图省/国名映射单源**：`tools/map-data/map_names.py` 成为唯一源（繁→简省名 + Natural Earth 国名），`generate-maps.py` 直接 import 并生成 `themes/photofolio/assets/js/map-names.js`（文件头标注生成勿手改，`--names-only` 只刷新映射），`footprint-map-data.js` 改为 import；新增省/国拍摄地只改 Python 一处
- **换列 FLIP 与地点注册表去冗余**：`utils.js` 新增 `BP_CARD_GRID_3COL_MIN`=1001、`FLIP_HYSTERESIS`=20 及清内联/记录矩形/收尾定时器共用工具，`cards-flip` / `about-stats` 改用（`cards-flip` 断点不再硬编码 769/1001）；`location-registry` 删除无人消费的 lat/lng 输出（`locations.toml` 坐标保留备用，地图点迹用照片坐标）
- **分析常量单源**：影调区界/剪裁/区域与色相分段数、schema 版本由管线 `analysis.py` 生成 `themes/photofolio/assets/js/analysis-meta.js`（文件头标注生成勿手改），灯箱改为 import、删除 JS 本地副本；跑管线即同步，避免 Python/JS 双写漂移
- **换图检测改输入内容哈希**：`photo.toml` 新增管线专用 `source_hash`（输入图 MD5 全 32 位，站点不消费），管线以它判断重处理；旧 mtime 换图也能发现并强制重算分析；新增 `backfill_source_hash.py` 一次性回填（本次已回填 83 条），`is_analysis_stale` 不再用源图 mtime
- **瀑布流行状态去冗余**：已显示行改由 `_plan.slice(0, _revealedRows)` 派生，删除 `_rows` 副本；`revealPlanRowsNow` / `rebuildPlanShown` 的建行容器/`applyRows` 收敛为 `renderRows` 唯一实现；`partitionRows` 删除无人消费的 `row.h`。1400/800/420 与跨档/同档 resize 的行数/行高/行宽逐项对比一致
- **瀑布流按行揭示**：加载单位由固定 12 张改为「一行」——初始化时按 `width/height` 预计算整组行计划，首屏揭示到「当前可见区域 + 约 200px」，之后每次滚动只揭示下一行；行内张数由宽高比与档位决定（1–6 张），不再固定。跨档位 resize 仍用 FLIP，并把待显示区前几张补进已显示边界行，保持每行铺满；同档位内行成员冻结缩放（行为不变）。图片未到时由 LQIP 模糊占位，揭示不再等待探测图与 700ms 转圈。加载策略（首屏额外高度、单批揭示上限、滚动触发距离）收编 `[params.grid]`，经新增 `components/masonry-grid.html`（网格标记/加载策略 data 属性/读屏状态/卡片循环的唯一实现）写入网格，masonry/infinite-scroll 读取并保留 JS 缺省回退；新增列表页只改一处 partial
- **移除无限滚动触发器与 pageSize**：原触发器只承担滚动哨兵职责、已无文字/转圈内容——改用网格底部作为滚动参考（底边越过视口底部 40px 揭示下一行），删除 `#load-more-trigger`、`[params].pageSize`、`data-page-size`、模板阈值与相关样式；`baseof` 解析阶段改为隐藏全部卡片，初始揭示按行计划放出；需要无限滚动的网格由 `data-infinite-scroll` 标记（系列详情页不加，仍一次揭示全部）；`[loading]` 文案去掉省略号，仅保留给灯箱/地图的读屏 `aria-label`
- **灯箱分析数据预取**：分析 JSON 原在点击展开后才拉取，展开后要空等一次网络往返（实测复用连接约 0.3s、冷连接更久）——灯箱打开/切图时改为预取当前照片与左右各一位（与图片邻居预载同窗），展开时直接命中缓存渲染；同 slug + 内容版本的在途请求去重（预取与展开共用同一 Promise，不重复下载），预取失败只告警、展开时 analyze 重试并走既有失败提示；每张打开过的照片多约 3.6KB 压缩请求，远小于旧版打开即探测的 w_800 采样图
- **分析结果跨会话即时回看（SWR）**：Service Worker 对 `/analysis/` 的 JSON 由 NetworkFirst 改为 Stale-While-Revalidate——回看同一张照片直接出运行时缓存、后台刷新，跨页面加载不再空等一次网络往返；内容版本（`?v=`）变化时换 URL、不命中旧缓存；指纹产物沿用同一缓存分支
- **RGB 直方图改线性纵轴**：原为 log1p 归一化纵轴（每张图按自身峰值缩放）——占峰值 0.1% 的尾部也会画到约一半高度，暗部/亮部尾端在所有图上都显得很高，与常规修图软件/手机相册的线性直方图观感不一致；改为线性像素计数，RGB 与明度曲线共用包含明度峰值的统一最大值（明度分布可能比单通道更集中，只按 RGB 峰值归一化会越过图表顶部）；三区占比条与 P50 保留，尾部细节改由占比与数值阅读
- **管线分析进度输出**：图像处理完成后，分析 JSON 生成原本全程静默（仅失败时告警），长时间运行无法判断当前照片/进度——需要生成分析数据的照片输出「🔍 图像分析中：文件名」与「✅ 图像分析完成：文件名」两行，失败仍保留错误行；最终汇总不变
- **灯箱切换状态机收敛**：`lightbox-switch` 的 `open()` 约 280 行拆为 `startSwitch` / `startFirstOpen` 两个分支函数与公共激活 `activateDialog()`（缩放浮现/普通首开重复的类、焦点/inert、抽屉重判、滚动锁收口）；五个在途监听槽（切图/滑出/滑入/换源/首开 load）经 `clearAllPending()` 在 open 入口与 close 统一作废，减少新增入口漏清导致的幽灵监听；行为不变
- **规格/README 对齐现状**：筛选补四组（含 `?s=` 範圍）与 `pushState` 语义、瀑布流按行揭示/无触发器、地图说明改为照片坐标（`locations.toml` 坐标保留备用）、`carouselCount`/`[params.grid]` 配置、Hugo 版本与 JS 模块表——文档与当前实现一致

### Fixed
- **作品网格 bundle 失败兜底**：解析阶段先隐藏全部卡片，若 bundle 加载/初始化失败，作品页会永久空白——`baseof` 内联脚本挂 4s 看门狗（未见 `masonry-ready` 即放出全部卡片、补 `src`、挂自适配网格兜底样式）；正常初始化不受影响
- **照片地点未登记构建期报错**：`photo.toml` 的 `location` 未登记进 `locations.toml` 时，足迹聚合仍收录并回退 urlize URL，但地点页不存在（点击 404、构建零警告）——内容适配器遍历照片地点，未登记直接 `errorf` 并列出名称，宁可失败不发布死链（当前 11/11 一致）
- **缺宽高照片的布局自愈**：照片缺 `width/height` 属性时仍按 3:2 兜底排布并告警，图片就绪后按自然宽高重算比例、重建已显示行——不再整会话按 3:2 排布、竖构图被 `object-fit: cover` 裁切且无恢复路径（当前数据 83/83 尺寸齐全，防数据地雷）
- **图片加载完成标记单源**：`utils` 新增 `markImageLoaded`（`isImageReady` + 一次性 `load`），masonry 显式赋 `src` 与 lazy-load 交集观察共用；失败图片不再被 `complete` 误标 `is-loaded`。同时把共享 `@keyframes spin` 从 `_gallery.scss` 移到 `_base.scss`，清理旧触发器/分批注释与 `isInSeriesPage` 死参数
- **无限滚动加载状态读屏通告**：无限滚动页面新增视觉隐藏的 `#masonry-status`（`role=status` / `aria-live=polite`），首次开始加载写「載入中」、全部加载完写「已載入全部作品」，同一状态不重复写；筛选重启先清空、空结果不播报完成。新增 `.visually-hidden` 工具类（1px + clip-path，不占布局），`no_more_photos` 文案仅供读屏、不恢复可见文字/转圈
- **首屏/深链揭示上限与视口变高补载**：首屏单批最多 24 张（1024×1366 从约 28–37 张降为 23 张，其余由无限滚动逐行补齐）；`?p=` 深链按 4 行/批揭示、批间让出主线程；无限滚动补 `resize` 监听（立即 + 900ms 延迟），窗口变大/全屏后不滚动也能补载；揭示链异常复位加载锁
- **筛选重启与 ?p= 深链竞态**：筛选重启入口立即递增代次并解除旧批次淡入等待（120ms 窗口内的滚动/深链不再按旧集合揭示）；`grid._restartPromise` 供 `?p=` 深链等待筛选稳定，目标不在筛选集合时放弃、连续重启时重试（最多 3 次）；无限滚动按代次丢弃过期批次并复位加载锁；SPA 换页清理未执行的筛选重启定时器
- **灯箱分析四项全关时初始化崩溃**：`[params.lightbox]` 的 palette/tonal/saturation/hue 全关时模板不渲染分析触发/容器节点，`initLightboxAnalysisControl` 仍对 null 调 `getComputedStyle`，抛错后 `initPageModules` 后续 masonry/infinite-scroll/filter 等模块全部不执行、作品页空白——控制模块在入口检测 trigger/wrap 缺失并返回空控制器，保证其余页面模块正常初始化
- **影调长短判定口径修正（灰阶跨度）**：短/中/长原按 P5–P95 线性光真档判定、阈值 7.7/14.3 档（0.20.0 由旧 gamma 域 3.5/6.5 ×2.2 等值迁移）——14.3 档超出 11 级区域系统约 10 档的跨度，長調实际几乎不可达；灰阶括号又用 P1–P99，标签与图表口径不一致——改为按 P5–P95 在 11 级等距灰阶上的跨区数判定（≤4 短、5–7 中、≥8 长），括号同步改用 P5–P95；灰阶条色块由 `pow(…, 2.2)` 改为与 zone 映射一致的线性等距灰阶；動態範圍（真档）保留为独立数值展示、不再参与长短判定；分析算法版本升至 3、全部分析 JSON 重算
- **饱和度判定改按分段占比**：原按全图平均 HSV 饱和度 + 18%/45% 阈值判定——均值易被小面积鲜艳色拉动（大部分像素低饱和的图仍判「適中」），图上又没有阈值线，45% 在轴中间却判「高飽和」——改为按低/中/高三段像素占比最大的一档判定（分段仍为 <18% / 18–45% / ≥45%），饱和直方图画出两条分界线，均值虚线保留为参考；分析版本升至 4、全部分析 JSON 重算
- **窄屏双列饱和度/色相高度对齐**：饱和度区块有说明行、色相区块没有，769–1000px 双列并排时色相内容整体偏矮、两列图表与区块底部错位——色相标题下补一行「色相分佈（按飽和度加權）」说明（与饱和度说明同款样式），两列图表与区块高度对齐
- **dev server 分析 JSON 陈旧缓存**：`/analysis/` 静态响应无 Cache-Control，浏览器启发式缓存会在 schema 升级（如 v3→v4）后继续回旧版 JSON，新代码校验失败、部分照片显示分析失败——dev server 配置对 `/analysis/**` 强制 `no-cache`（与 JS/CSS 同法），生产构建不受影响；已有缓存需强制刷新一次
- **高速快门 EXIF 被压成 0/1**：曝光时间的分数近似分母上限原为 4000——1/8000 会被近似成 1/4000，1/12800 及以上会退化为 0/1——上限提高到 1,000,000，覆盖常见电子快门（1/8000、1/12800、1/32000 等）；受影响条目按原始 EXIF 核对
- **geocode 脚本 GBK 控制台崩溃**：状态行使用 ✓/✗/⛔/↳ 等非 GBK 符号，Windows 默认 GBK stdout 打印失败结果时抛 UnicodeEncodeError、脚本中断——按照片管线同款方式将 Windows stdout 重包 UTF-8，输出恢复正常且脚本继续处理剩余条目
- **色相直方图零柱高度为负**：切图 tween/浮点边缘在零值柱附近可能把柱高算成 -0.01，浏览器报 `<rect>` height 属性无效——渲染时把柱高钳到 ≥0，零值柱保持贴底；个别照片不再报错

## [0.20.0] — 2026-10-21

### Added
- **灯箱图像分析改管线预计算（浏览端直读结果）**：图像分析原为浏览时在线采样——展开下载 w_800 采样图（约 200KB，CORS 依赖、离线不可用）再 canvas 逐像素统计（手机端 CPU 开销、与主图解码争抢带宽）——改为照片生成管线在加水印前对全分辨率原图预计算（`tools/photo-pipeline/src/analysis.py`：单趟逐像素融合 Rec.709 明度/HSV 饱和度/色相加权/色卡量化，RGB 直方图走 Pillow C 实现；统计口径自 JS 整体迁入、成为唯一实现），结果写 `static/analysis/{slug}.json`（v1 schema 含 v 算法版本号，约 2–3KB/张，入库随部署发布）；main.py 增独立惰性步骤（结果缺失或版本过期才重算，首次接入自动全量回填、日常增量只付新增照片，与重处理判定解耦）；灯箱 lightbox-analysis.js 删除探测/采样/统计，改按 slug 拉取结果（同源 fetch、SW 运行时缓存离线可回退）后纯数学派生曲线并渲染（图表/形变动画/失败提示卡保留，失败语义收敛为结果拉取失败）；分析对象由压缩衍生图升级为原图口径、统计更忠实；**動態範圍与三区档位边界按国际标准定义**（sRGB 值先经 IEC 61966-2-1 标准传递函数解码线性光、log2 直方图取 P5–P95 百分位得真档——原 gamma 域数值约为真档的 1/2.2；纯黑像素按 16 位精度下限 2^-16 计不产生无穷大；分档阈值 3.5/6.5 换算到真档 7.7/14.3 保持既有定性分档行为；三区边界 118 灰两侧改精确一档 85/162 取代原 √2 近似 83/167）；區域系統标注精简为「曝光灰階」（删除括号内灰阶范围说明）；饱和度图补「虛線為均值」标注（与直方图虚线说明同款）；「亮度中位數」文案统一为「明度中位數」；**双失败切图分析区塌缩闪烁修复**（失败提示卡入口不再提前收起、保持旧态直到结果到达——原入口即藏使提示卡成为唯一内容的分析区塌为 0 高、上方 EXIF 随 is-fit 重判两段式跳动）

### Changed
- **拍摄档案档位标签去描述词**：焦距分布（超廣角/廣角/標準/中長焦/長焦/超長焦）与快门分布（長曝）的中文描述词删除、只保留数值范围（如「廣角 17–28mm」→「17–28mm」），与光圈/ISO 档位的纯范围口径一致；标签列随描述词去除收紧（7.5em → 5.5em，最长档位仍完整显示）
- **瀑布流 resize 重排比例查找去重**：relayoutShown 的行高求和与 applyRows 定尺寸各对全部已显示作品查一遍 `grid._ratios`（rAF 逐帧热路径上每帧重复数百次 Map 查找）——比例数组先构建一次、行循环与定尺寸共用，行为零变化
- **FLIP 重建强制重排收敛单次读取**：flipRebuild 的 Invert 提交对每个作品读一遍 offsetHeight——布局是文档级、逐项读取不产生额外 reflow，收敛为单次读取（与全站其余 20 余处强制回流写法一致），行为零变化
- **灯箱作品收集 closest 遍历收敛**：collect 对每个 wrapper 先爬 `.masonry-item` 再从 wrapper 重爬 `[data-title]`，重复走了 wrapper→card 一段路径——对调顺序、is-hidden 检查改以 card 为起点（card 恒在 item 内、模板结构单源，结果等价），每个 wrapper 省一次 matches/parentNode
- **筛选恢复排序改装饰-排序-还原**：matching 的 sort 比较器每次比较对同一元素重复查 `_origOrder` Map（约 2·n·log n 次），order 值会话内不变——装饰阶段每元素只取一次、比较器退化为纯数字比较，行为零变化
- **瀑布流行宽取整改四舍五入**：非末张宽度原只舍不入、误差单向为负，末张系统性吸收 ~n/2 px 正偏差、总是宽于理想——改 round 使误差 ±0.5px 正负分布、末张吸收量降至 O(√n)；防换行不依赖逐项 floor（末张向下取整已使行宽总和精确 ≤ 容器宽）

### Fixed
- **桌面收起图像分析无滚动动画（滚动与居中同窗并发）**：收起瞬间 is-fit 立即翻转——详情区滚动上下文当场消失、scrollToTop 回滚动画的写入被静默忽略、视口瞬跳居中——收起改「滚动 + 居中同窗并发」（打开动作的逆向）：收起窗口内经 fitAdjuster 冻结翻转（详情区保持可滚动、回滚动画真实生效）、详情区内容经 no-margin-center 保持顶对齐随滚动上行，同时以 transform 过渡驱动整组（标题/胶囊/EXIF）同步下滑至居中偏移（合成器驱动零逐帧重排；margin 版每帧整面板 reflow 与滚动叠加成重绘抖动、观感残影，弃用）；过渡结束同帧交换为真实 is-fit 居中（先清 transform 再翻转——同任务无绘制、视觉连续且判定读到不被撑大的干净布局）；无描述照片的故事块隐藏改 hidden 属性、详情区末可见子块经 :has 顺延接剩余空间（翻转瞬间无内部跳变）；**审查轮修复（并入本条）**：窄屏下滑门控（is-fit 不适用则不下滑）、已居中态不下滑、触发行足迹改初始化缓存（不再临时摘类测量掐死在途复现过渡）、收起收尾幂等化（transitionend/transitioncancel/超时三路兜底、槽位可拆）、分析结果缓存改渲染成功后写入且命中路径异常自愈、schema 版本与形状校验、空 slug 守卫；管线侧同名换图 mtime 判定、JSON 原子写、缺结果告警；is-fit 冻结对 force 豁免、fitAdjuster 改布尔语义
- **dev server 陈旧资源（SW 对无指纹文件走 SWR）**：hugo server 输出的 bundle.js/style.css 无哈希，SW 的「缓存即用、后台更新」把旧构建持续回给首访、本地调试被陈旧 JS/CSS 卡住（实测：浏览器运行着 inert 修复前的旧代码、修复后症状依旧）——仅指纹文件（含 `.hex.` 段）走 SWR，无指纹资源走 NetworkFirst（仍入运行时缓存、离线照常回退）
- **收起图像分析 aria-hidden 焦点警告**：点击收起按钮后按钮保留焦点、wrap 同步置 aria-hidden，焦点落在隐藏子树（Chrome 报警告并阻断隐藏）——wrap 补 `inert` 属性（模板初始态 + JS 开合/重置同步切换）：aria-hidden 保留读屏语义、inert 使浏览器自动移出焦点，警告消除（无头探针以 ?p= 直达场景复现验证）
- **明暗主题切换图标动画被全站过渡压制压掉**：切换窗口的 `transition: none !important` 一刀切连图标的太阳/月亮形态动画（光线缩放 + 核心交叉淡入）一并压成瞬时快照——VT 路径给两个图标挂 `view-transition-name` 命名组（root 快照排除图标区域、旧态组缩放淡出/新态组缩放淡入重放原形态动画，透明侧组动画天然静默，时长/曲线与整页交叉淡化同步；SPA 换页不经 VT、命名组无副作用），无 VT 降级分支挂 `theme-switching-no-vt` 标记类、经 no-preference 媒体查询豁免压制恢复原元素级过渡（减弱动态用户仍由全局兜底归零）
- **收起图像分析被滚动惯性尾打断**：滚到底立刻点击收起时，旧手势的惯性 wheel 事件仍在点击后逐批到达——处理器首行无条件的 cancelScrollAnim 把在途回滚动画瞬跳归零（桌面瞬跳、观感为反弹跳动），窄屏上同批事件还继续驱动抽屉 level 拉低（双重运动、落点随惯性尾幅度不定）——收起编排期间经 setInputHold 挂起滚轮输入（wheel 整链早退，旧手势不接管刻意编排），finish/再展开/关闭重置解除
- **收起图像分析下滑过头再上移**：下滑偏移的预测按 offsetHeight 逐块求和（漏外边距、整数取整），与终态翻转的 scrollHeight 实测口径不一致，差值经 0.3s 残余补偿吸收呈「下滑过头再轻微上移」（带描述照片还漏故事块边距、过头量更大）——预测改与翻转判定同口径的 scrollHeight 推导（残余归零），下滑门槛与翻转终态判据一致（边界带反弹一并消除）
- **两张照片灯箱上一张恒向前滑**：切换方向按目标索引反推（目标 == 当前+1 判正向），恰好 2 张时上一张与下一张的目标是同一张、反推恒判正向——方向改由调用方显式传入（prev -1 / next +1，滑动切图按方向分流的入口本就有方向信息），索引反推删除
- **SPA 跳转不校验响应状态**：fetch 不检测 res.ok，404/500 响应体被解析后原样替换进正文——URL 已更新、内容却是错误页且无恢复提示——非 2xx 抛错走既有网络错误兜底（完整导航展示浏览器真实错误页）
- **测量监听不摘除**：measureRatios 的 load 监听 settle 后永久留在图片上（settled 守卫下重复触发已无意义）、空 error 监听为死代码——load 改 once 触发即摘除（AVIF→webp 重试语义不变：重试的 load 即首个 load）、空监听删除
- **灯箱对话框名称静态**：role=dialog 仅静态 aria-label、名称不随内容变化——加 aria-labelledby 指向照片标题（打开即填充；标题为空时按 accname 规则回落 aria-label）

## [0.19.0] — 2026-10-18

### Added
- **灯箱图像分析加载失败提示**：探测图加载失败（网络/未开 CORS）或采样渲染异常时原为静默隐藏全部图表区、无任何反馈——改为与筛选空状态同款的提示卡片（虚线框 + 新增 alert 警告图标 + 文案「無法載入分析結果，請檢查網絡連線」），构建期预渲染于图表容器末尾、JS 按探测结果切换 hidden（失败显示、成功/缓存命中隐藏，收起再展开自动重试；切图时 analyze 入口先收起上次提示、成功/失败路径各再置位）；灯箱内无底色、图标与文字上下居中排布（图标 3.2em + 小号文字 0.8em、面板内收紧，display 限定 :not([hidden]) 防压过 UA 的 hidden 规则；虚线框取亮色 `--color-text-muted`——灯箱内 `--color-border` 固定为暗色不可见；上下边距与正常图表区块同构——上 1.1em 与 EXIF 同距、下 0 由收起按钮自带 1.1em）；中屏双列网格占满整行并自分隔线规则排除（图表开关配置变化会改变其 DOM 序号、偶序时被误当第二列项）；随图片切换与面板同步淡入

### Changed
- **灯箱分类/系列胶囊悬停文字改白色**：绿底填充态文字原取 `--color-bg-card`（仿筛选按钮激活态）——灯箱组件把该变量固定重声明为暗色卡片色，绿底上呈深色文字——改取灯箱文字白 `--color-text`（灯箱内固定 91% 白），与固定暗色面板观感一致

### Fixed
- **明暗主题切换文字/标题滞后（不同步）**：H2 标题（%section-heading）/导航文字（.site-nav a/.nav-parent、.logo-text）与 body 自 0.17.0 起带 0.3s 元素级颜色过渡，0.18.0 又叠上 View Transitions 整页快照交叉淡化——切换时这些元素在交叉淡化下仍跑自身渐变、有效进度约为两者乘积，明显滞后于卡片等瞬时换色元素——主题切换窗口（html.theme-switching，既有挂类机制）内全站过渡统一压制，切换动作瞬时完成、动画由 VT 交叉淡化唯一提供（无 VT 浏览器退回瞬时切换，全站同刻换色）；header 既有的 theme-switching 临时过渡规则随压制成为死规则、一并删除
- **亮色主题首页导航下拉菜单文字不可见（自定义属性自引用循环）**：HSL 迁移把 .nav-dropdown 的「还原主题色」写成 `--color-text: var(--color-text)` 自引用——自定义属性引用自身构成循环、判定 guaranteed-invalid，面板内文字色回退继承 header 强制的白字、白字压浅白面板不可见——改按主题分量重建（`hsl(var(--color-text-h), …)`）：header 强制规则只覆盖主值、分量仍指向亮色主题值
- **无限滚动跨页摘监听**：SPA 跳转时旧页末批加载的异步收尾经模块级槽位摘除新页面的滚动监听、致新页剩余作品加载不出——收尾加页面归属守卫、拆线仅作用本实例
- **主题切换窗口内打开灯箱面板不可见**：主题切换窗口的全站过渡压制（`!important`）压过缩放浮现的普通内联过渡、transitionend 不触发致面板卡在隐藏态——缩放/收起的内联过渡以 important 同级写入（内联重要声明压过样式表重要声明），清理改 removeProperty（普通赋值清不掉 important 声明）
- **主题切换窗口内移动菜单开合残留陈旧收尾**：过渡被压制时 transitionend 不触发、上次开合的收尾监听残留，下次开合的首个 transitionend 会拦腰清掉在途过渡——收尾监听入槽位、每次开合前先作废旧监听与残留内联过渡
- **滑动接管作废在途滑出/滑入收尾**：触屏横向接管把主图过渡置 none、在途滑出/滑入的 transitionend 永不触发，残留收尾监听会在回弹/下一次切图的 transitionend 上重放（未达阈值的回弹仍把照片换掉/提前恢复裁剪）——接管时经钩子摘除在途滑出与滑入两个收尾监听
- **水平接管残留拖拽禁选中**：横向接管结束拖拽时不摘 is-dragging 类（收尾路径因状态已复位早退），面板文字整场无法长按选择——接管分支与状态成对摘除
- **灯箱背景 AVIF 重试再失败无恢复**：AVIF 失败转 webp 重试时 error 监听被消费，webp 再失败死层永驻、背景纯黑直到下次切图——重试在途不删层、重挂监听等待重试结果（成功走淡入、失败走删层与上一层淡回）
- **关闭缩小动画尾部被切断**：关闭容器的 0.35s 内联过渡与缩小动画同时长，却同任务被无条件清空（从未生效）、容器退回样式表 0.3s、缩小尾部 0.05s 被 visibility 提前翻转切断——清除移入缩小收尾、覆盖全程生效
- **分析区收起回滚动画不被再展开取消**：收起启动的内容回滚在快速重新展开后仍逐帧强制 scrollTop 归零、覆盖用户滚动输入——抽屉导出回滚取消、展开分支调用
- **明度曲线金色收编 CSS 变量**：直方图明度曲线与图例圆点的金色原为 JS 字面量 rgb 值（颜色体系唯一 JS 例外）——收编为 --dark-lum-curve 四元组（样式表设定 stroke 与圆点背景），JS 不再持有颜色字面量
- **测量失败比例污染网格缓存**：无宽高属性照片的 error 路径把兜底比例（1.5）经 settle 永久写入比例缓存、阻断后续真实比例（AVIF 转 webp 重试成功后 load 写不进）——error 不写缓存也不结束测量，失败由超时兜底结束（与超时同款只影响本次排布）
- **无网格页跳转残留旧网格观察器**：ResizeObserver 断开仅在存在网格的新页执行，跳转无网格页（关于/足迹列表/首页/404）时旧观察器持续持有已脱离文档的整棵作品子树——断开移到早退之前（与懒加载同款清理先于早退）
- **分类卡观察器早退在断开之前**：换页后无未揭示卡片的页面直接早退、旧 IntersectionObserver 持续持有首页卡片子树——断开移到早退之前
- **网格间距兜底硬编码**：行间距读取失败时以 8px 臆造值参与行宽计算（与 CSS 声明脱钩、根字号/间距改动后行宽错档）——只缓存真实读取值，读取失败按 0 参与本次排布且不缓存
- **瀑布流揭示两段式**：.masonry-item 的 transform 过渡写成「0.4s + 弹簧变量」，变量自带时长使展开后成双时间值、第二个按规范解析为 delay——每张照片先淡入、停顿后突然上滑——时长由变量自带、删除前缀
- **FLIP 收尾定时器残留**：分类卡与关于页统计卡的 400ms 收尾定时器无槽位，快速二次断点翻转时旧定时器清掉第二次动画在途的内联样式（卡片中途急停）——定时器入各网格槽位、新翻转前先作废旧收尾（关于页头部翻转同修）
- **轮播断点差 1px**：轮播 6 处桌面断点 min-width:768px 与全站 769 分界不一致，768px 视口同时命中两套体系——统一改 769（导航滑入动画断点同修）
- **长度单位混用**：SPA 进度条 2px、关于页隐藏控件 1px 改 em（0.125em/0.0625em）；轮播 5 处 rem 经评估为视口锚定的固定偏移、转 em 会随组件字号（0.7em）缩放致位置漂移（违背值等价）——保留 rem 并补因果注释（与灯箱面板间距单位同因的正当例外）
- **地图边界色游离于颜色体系**：亮色主题 --color-map-border 裸 hsl 字面量未走四元组定义——改经 defineColorHSL 定义
- **渐隐遮罩硬编码黑**：筛选胶囊右侧 mask 渐变 #000 字面量（全库仅剩 hex）——改 var(--color-black)
- **修饰键点击被劫持**：站内链接拦截未过滤 Ctrl/Cmd/Shift/Alt——新标签/新窗口打开被劫持为同标签 SPA 导航——修饰键点击放行浏览器默认行为
- **淡入收尾定时器残留**：上次导航的 200ms 收尾定时器无槽位无代次守卫，窗口内再导航时旧定时器清掉新导航刚写入的淡出过渡、旧 rAF 链回写透明度——收尾入槽位、导航启动先作废、rAF 链加代次守卫
- **带查询串 URL 导航高亮熄灭**：筛选/灯箱的 ?y=/?p= 等 URL 经前进/后退恢复时与导航链接裸字符串比较恒不匹配、高亮全部熄灭——匹配改按 pathname 忽略查询串（首页特判同法）
- **返回顶部点击监听累积**：按钮在壳层不重建但每次 SPA 换页重复挂载 click 监听（scroll 监听有拆线、click 无）——与 scroll 同款拆线/重挂
- **轮播后台标签页继续轮换**：自动播放定时器无 visibilitychange 处理，标签页隐藏时被节流仍触发轮换与 Ken Burns 空转——隐藏即停、可见恢复（对照系列页氛围粒子停帧先例）
- **关闭维度后旧筛选参数永不清理**：URL 同步只写已渲染筛选组的键，配置关闭的维度（如 ?l=/?c=）在旧链接中永久残留、每次访问都重复一次隐藏-重启-揭示的闪现——全部维度键入更新、未渲染维度显式清空
- **筛选选项与网格集合脱节**：选项由「封面+单图」集合推导而网格渲染含组照内页——内页独有的年份/地点/类型无对应按钮、永远筛不出——选项改从网格渲染集推导，与卡片 data 属性同源
- **分类筛选按钮回退英文键**：分类按钮标题经相对路径 GetPage 恒解析为 nil、回退显示 scenery/… 英文键——改绝对路径（/categories/%s，与照片卡同款先例），开启维度即显示風光/人文/花木/動物
- **足迹地区页触发器漂移**：加载触发器为无条件渲染的空 div，与全部作品页完整标记（spinner/加载文案/role/aria-live/不足一批不渲染）漂移——对齐完整标记与条件渲染
- **系列照片列表未匹配静默丢弃**：front matter photos 条目与 photo.toml 匹配失败时静默跳过、少图零告警——未匹配条目构建期 warnf（与 theme 键校验同款）
- **悬停信息焦距/光圈硬编码**：照片卡悬停 meta 的 mm/f/· 为模板硬编码文本——改 i18n 格式串（both/focus/aperture 三键，与日期同口径）
- **空状态卡片骨架收敛**：全站 7 处 empty-state 骨架复制且已漂移（hint 子段/hidden/图标名各异）——抽 components/empty-state.html（icon/titleKey/hintKey/id/hidden/class 参数），7 处调用点替换
- **页面头骨架收敛**：全站 6 处页面头骨架复制且计数行已漂移（仅全部作品页包 photo-count-num span）——抽 components/page-header.html（countKey/count/countId 参数），6 处调用点替换
- **重复 manifest 链接**：site-meta.html 与 manifest.html 各输出一条相同 link（$manifest 变量仅服务于冗余链接）——删除重复链接与变量
- **manifest 颜色与样式表互指**：manifest.tmpl 的 theme_color 硬编码为 --color-bg 暗色四元组手工拷贝、仅口头承诺同源——两侧注释互指锁死（Hugo 无法解析 SCSS 变量，改色须两处同步）
- **Instant.page 陈旧 CDN 注释**：模板内 HTML 注释仍称「使用 jsDelivr CDN」、与自托管实现矛盾且点名外部品牌——改模板注释（不输出进管线）并去品牌
- **i18n 文案简体混入**：完成文案「已加载全部作品」与直方图标题「虚線」混入简体字、与全站繁体口径不符——改「已載入全部作品」「虛線」
- **图标孤儿数据删除**：svg.toml 的 mail/globe 两枚图标零调用点（图标瘦身后的残留）——删除
- **灯箱断点单源**：1000px 窄屏断点在 lightbox.js 与 lightbox-drawer.js 双份字面量、仅靠注释口头同步——收敛 utils.js BP_LIGHTBOX_NARROW 常量；抽屉内 768 第二档经 BP_DESKTOP_MIN−1 推导（与全站窄屏上限严格互补）
- **分类卡观察器迁出编排器**：首页分类卡片交错渐入（含 IntersectionObserver）作为唯一功能实现嵌在 main.js 编排器内——迁出为独立模块 category-reveal.js（一功能一文件，编排器回归纯编排）
- **宽高回填脚本路径层级**：ROOT 少一级、hugo.toml 与 photo.toml 解析到不存在的 tools/ 子目录——补一级指向仓库根（对照地图生成脚本同法）
- **TOML 读写转义**：photo.toml 写入不转义双引号/反斜杠、解析正则读不回转义值——值含引号/反斜杠时全量重写生成非法 TOML、字段损坏——写侧统一清洗转义、读侧支持转义序列并逆还原（往返与 tomllib 验证通过）
- **地理编码兜底误落**：高德任意异常一律落 Nominatim 兜底，key 失效/配额耗尽时境内地址改由境外服务解析、错误坐标静默写入——key/配额类错误（infocode 1000 前缀）不落兜底、中止循环；无结果/网络异常仍走原兜底语义
- **OSS 列表分页**：list_objects 默认单页 100 条，桶对象超限后「已在云端」判定失效、未变化文件被重复上传——分页循环拉全
- **压缩质量下限失守**：质量循环只尝试到 15 即退出、无终检，超 400KB 静默输出——循环至 10 并终检告警
- **地图源缓存损坏永久崩溃**：缓存命中分支解析在 try 外且写入非原子，中断残留的截断缓存让每次运行都崩溃——损坏即重下载 + 临时文件原子替换
- **灯箱图表网格长度单位**：中屏双列网格列间距与分隔线 rem 三处无豁免注释——改 em（容器链无字号声明、值等价）
- **关于页窄屏断点单源**：max-width:768px 字面量与全站窄屏上限互补却独立写死——经 BP_DESKTOP_MIN−1 推导（与灯箱抽屉同法）
- **分类卡悬停阴影被网格裁剪出硬边**：.grid 静态 overflow-x:clip（防放大修复的裁剪）把左右两列卡片的悬停阴影在网格边界切出明显分界线——裁剪改挂 FLIP 窗口类 is-flipping（cards-flip.js 动画期间挂、收尾摘），正常态阴影完整、防放大裁剪语义不变

## [0.18.1] — 2026-10-18

### Changed
- **PWA manifest 移入主题并转模板生成**（与博客同款）：站点级 static/manifest.json 删除，改 assets/manifest.tmpl 渲染发布（partials/manifest.html 输出 link + 发布）——theme_color/background_color 自 `#fff` 改为暗色背景 `hsl(202.5, 22.2%, 7.1%)`（与 :root 的 --color-bg 四元组同源，原白值与暗色默认主题不符、启动画面闪白），start_url 自 `./` 改 `/`；顺带补上备好未引用的 apple-touch-icon 链接
- **front matter 统一 TOML 与 archetype 归位**：content 全部 front matter 自 YAML 转 TOML（+++，与博客一致）；站点级 archetypes/default.md 删除（此前遮蔽主题级的照片页模板、hugo new 实际生效简化版）——主题级 archetype 同步转 TOML 并恢复生效
- **图标数据瘦身与渲染收敛**（对齐博客的 icon 体系）：data/svg.toml 每条自完整 `<svg>` 瘦身为「差异属性 + 内容」，公共属性（xmlns/viewBox/fill/stroke 描边集）收敛到新增的 `partials/utils/icon.html` 单点注入（约 -36%，9489 → 6063 字节）；填充型图标由数据自动识别（svg 标签含 `fill="none"` 即不注入描边属性）、描边粗细覆盖用 `variant "thick"`（箭头 2.5）；30 个调用点（含 4 个动态 `index hugo.Data.svg` 调用）迁移为 partial；验证：渲染属性集一致、无重复属性、箭头 2.5 与填充图标描边豁免均正确
- **系列页氛围粒子 canvas 位图改 SVG 矢量**：叶子/纸屑自离屏 sprite 迁移为 path（坐标逐点换算）、闪光/火星/尘土径向渐变迁移为 SVG radialGradient defs（stop 色引用 CSS 变量）；每帧仅更新 transform 与 opacity 属性（运动模型原样复用），矢量天然适应高 DPI 与浏览器缩放；颜色改为 `--color-particle` 四元组（各主题 SCSS 声明、SVG 直接引用），canvas 时代的 `--rgb-particle`/`--rgb-white` 数据变量一并删除——颜色体系自此无例外；渐变 id 带实例序号防 SPA 过渡期同名串扰；模板/样式类名 series-canvas 改 series-ambient
- **SCSS 目录分层与排版注入表驱动**（对齐博客）：assets/scss 平铺改为 base/layout/pages/components 四层（base/responsive 保持最后引入），main.scss @import 路径与分组注释同步更新，编译 CSS 指纹逐字节一致；site-fonts 的 4 段字体栈与 8 个字号变量收敛为 slice 表驱动注入（字体名拆分/加引号/fallback 只写一遍），输出逐字节不变
- **partials 三层分组**（对齐博客结构）：layouts/partials 平铺改为三层——根目录放页面框架（head/header/footer/hero-preload/page-others/site-*），components/ 放 UI 部件（photo-card/categories-cards/series-cards/series-covers/about-stats*），utils/ 放纯函数（img-url*/photo-sorted/location-registry/series-url/jsonld*）；全部调用点路径同步更新，构建产物仅时间戳差异
- **head 拆分与全站缓存策略**（对齐博客的缓存约定）：head 的页面无关部分拆为 site-style（CSS 管线）/ site-fonts（字体外链与排版变量）/ site-meta（favicon/manifest）三个 partial 并 partialCached（variant 含语言）；img-url 新增 img-url-cached 包装（variant 单点拼接，photo-card 等循环内高频调用跨页面共享）；photo-sorted / location-registry 按 order / 常量 variant 缓存（全站排序与地点注册表只计算一次）；构建产物仅空白与时间戳差异、渲染等价
- **颜色体系迁移 HSL 四元组**：`--rgb-*` 分量体系（`rgb(var(--rgb-*))` / `rgba(var(--rgb-*), a)`）整体迁移为 `defineColorHSL` 四元组（`--x` 主值 + `--x-h/-s/-l` 分量，与博客机制一致，2026-10-17）——不透明色 `var(--x)`、带透明度 `hsla(var(--x-h), var(--x-s), var(--x-l), a)`；`:root` 固定暗色分量改 `--dark-*` 四元组（灯箱/轮播引用），主题色由 `:root`（暗色默认）与 `[data-theme="light"]`（亮色）各自 defineColorHSL 声明，原「RGB 分量 → 语义层间接引用」的两层结构消失；`--rgb-white`/`--rgb-particle` 为 series-ambient.js 的 canvas 数据（RGB 分量字符串、非 CSS 颜色）保留不动；全部颜色值逐一换算（1 位小数精度）并经 HEAD worktree 基线逐值验证一致
- **灯箱 dialog 语义与焦点管理**：容器补 `role="dialog" aria-modal="true"` 与 aria-label（i18n `lightbox_dialog`）——打开时焦点移入关闭按钮、背景页（头部/主内容/页脚）设 `inert`（读屏器不再穿透背景、Tab 不再游走页面后部），关闭时先恢复背景、再把焦点还原到触发作品卡（SPA 导航关闭不还原——页面内容即将替换）；打开焦点与关闭还原经 switch 模块 opener 槽位管理
- **导航「作品」下拉键盘可达**：父项 span 补 `tabindex="0" role="button" aria-haspopup/aria-expanded`——聚焦即经既有 `:focus-within` 展开、Tab 进入子项链接；Enter/Space 与点击同管线切换展开（桌面鼠标模式下点击由悬停路径接管、键盘仍可用），Escape 收起并把焦点带回父项；aria-expanded 随 sub-open 切换与焦点进出同步（resetSubMenus 一并复位）；桌面点击下拉之外关闭不再限于触屏（键盘展开的 sub-open 同路径收起）
- **足迹地图省/国区块键盘可达**：有照片区块补 `tabindex="0" role="link"` 与 aria-label（地点与作品数、与弹层同 countFormat）；Enter/Space 经根级 keydown 委托走与点击相同的跳转管线（此前区块 path 不可聚焦、focusin/out 弹层监听与 :focus-visible 样式均为死代码）；**开发期修复（并入本条）**：点击区块时焦点落到 path，Chromium UA 给 `:focus` 画 auto 5px outline（鼠标点击聚焦不命中 `:focus-visible`，只遮后者无效）——SVG 元素的 outline 按包围盒画矩形，省/国区块出现包住整块的矩形黑框——区块自身 `:focus`/`:focus-visible` 补 `outline: none`（沿区块形状的 accent 描边聚焦样式保留，键盘指示不受影响）
- **中屏抽屉鼠标文本选择恢复**：抽屉拖拽模型的 pointerdown 拦截原对所有指针类型生效——769–1000px 桌面鼠标同样无法选择/复制 EXIF 与标题（user-select:none 恒开）——鼠标不进入拖拽模型（展开由滚轮路径覆盖）、文字选择恢复；触屏拖拽期间仍经 `.lightbox.is-dragging` 类禁选中（防选择触发 pointercancel 打断拖拽，进入/结束/打开重置三处切换），原桌面媒体查询的恢复声明随新方案移除
- **分析触发行展开后移出 Tab 序**：展开态收起入口移至分析区底部，触发行以 max-height:0 + opacity:0 隐藏但未设 visibility——0 高不可见按钮仍可 Tab 聚焦、焦点环画在不可见元素上——补 `visibility: hidden`（与分析区容器收起态同法）
- **第三方依赖与 SW 边界加固（安全审查轮）**：① instant.page 由 jsdelivr CDN 引用改**自托管**（static/js，附 MIT 许可证头）——原引用无 SRI、模块脚本以同源身份执行，CDN 被投毒即获得整站同源脚本执行能力（自有 JS/CSS 均有指纹+SRI，此前唯一缺口）；② Service Worker 同源判定由 `startsWith(origin)` 字符串前缀改 **origin 精确比较**——前缀匹配放行 photo.guanqr.com.evil.com 等域名、把跨域响应写入运行时缓存；③ RSS 条目 CDATA 内自由文本（作品名/地点）补 `]]>` 拆段转义——含该序列会提前闭合 CDATA 注入 XML（isPlainText 输出格式下 Hugo 不自动转义；当前数据无此字符，属防御性修复）
- **轮播语义与加载反馈等无障碍细节（审查轮低严重度项）**：① 轮播激活圆点补 `aria-current="true"`、非激活 slide 补 `aria-hidden`（模板初始态 + 切换同步）；② 无限滚动触发器补 `role="status" aria-live="polite"`（自动加载与「已展示全部」通告读屏器）；③ 灯箱四张图表（直方图/区域标尺/饱和度/色相）`role="img"` 补 aria-label、主图转圈补 `role="status"`；④ 导航当前页链接补 `aria-current="page"`（模板初始态与 SPA 切换同步）；⑤ 首页向下滚动按钮 aria-label 改 i18n（`scroll_down`）；⑥ 减弱动态补三处遗漏：筛选计数动画直切、瀑布流逐张错峰直切（60ms/张 setTimeout 不受 CSS 兜底影响）、抽屉箭头回顶动画直切（与分析区收起回滚同法）；⑦ 轮播圆点点按区域纵向扩展（0.7em 内边距 + 负边距抵消——总高约 29px，原仅进度条高约 6px，视觉位置不变）
- **动效反馈增强轮**：① 瀑布流卡片按压反馈——`:active` 抬起量收回到 -0.05em（按下瞬时响应、松开弹簧回弹，与灯箱打开衔接）；② **灯箱关闭逆向 FLIP**——关闭时主图缩小回当前照片的网格缩略图位置（打开动画逆过程，容器淡出同时长 0.35s 同步）；仅当当前照片卡片仍在视口内时执行（切图切到视口外照片、SPA 导航关闭、减弱动态退化为普通淡出——原路返回无意义的场景不缩小）；zoom 模块新增 collapse 方法（与 start 共用 pendingDone 槽位防幽灵收尾）；③ 首页轮播 **Ken Burns 微缩放**——激活 slide 在自动播放时长内 1.0→1.05 极缓推近（WAAPI fill forwards 保持末端态）；切换时旧 slide 保持放大态随交叉淡化淡出、不做缩回（展示期与切换均无缩小过程），重新激活时从 1 重新缓推（正值透明淡入、无可见跳变）；减弱动态跳过；④ 首页 hero 标题/副标题/胶囊按钮首载交错上浮入场；⑤ 导航下拉菜单入场补位移动画（margin 位移——absolute + transform 是 WebKit 旋转视口宽度取旧值 Bug 287042 的触发模式，刻意不用 transform）；⑥ 筛选切换旧网格整体快速淡出（0.12s）后重启、与揭示错峰淡入衔接（连点筛选旧定时器作废、网格保持淡出态直至最后一次切换）；**开发期修复（并入本条）**：无限滚动初始化在淡出完成前执行、读到重启前的旧待加载队列——上一轮筛选全部加载完（监听已摘除）时队列为空，误判「已展示全部」后重启，剩余作品（如组合结果 13 张、首批揭示 12 张剩 1 张待加载）无监听永远加载不出来、触发器卡「载入中」——restartMasonryGrid 增加重启完成回调（连点筛选旧回调随旧定时器作废），无限滚动初始化改在回调中执行、读到的已是首批揭示后的准确队列；**同源一并修复**：空匹配时重启无条件恢复触发器显示、apply 的 display:none 被淡出后的重启覆盖、触发器残留在空状态卡片下方——重启改按新集合是否为空决定显示；⑦ **足迹地图加载指示**——几何数据 fetch 与 SVG 构建期间地图框内居中转圈（与灯箱转圈同款、`role="status"` 读屏器通告；并入减弱动态白名单保持旋转），构建完成（含几何失败的网格+点迹降级）后移除——慢网下不再只有空白框

### Fixed
- **「宽窄切换后页面放大」根因定位与修复**：宽窄切换/快速来回切换时，分类网格列数切换的 FLIP 动画（cards-flip 的 Invert 阶段 translate/scale 把卡片摆回旧列位置）产生 **transform 视觉溢出**——旧列位置超出新视口宽度，transform 溢出进入 body 的 scrollable overflow（scrollWidth > clientWidth），浏览器（Chrome 模拟器与真机同款行为）据此启用适配缩放且**不回退**，页面「放大」直到人工缩小——`.grid` 容器加 `overflow-x: clip` 裁剪 FLIP 瞬态溢出（不创建滚动容器、不参与视口传播规则）；`html`/`body` 另加根级 `overflow-x: clip` 兜底（hidden 参与视口传播规则、body 的 used 值会被置回 visible 而不裁剪）；无头高压验证（5 轮连续收窄 240-900px + 20 轮快速来回切换密集采样）全程无溢出无缩放偏移
- **灯箱缩放浮现布局盒锁被幽灵监听提前摘除（打开显示小图、大图就绪后跳变）**：第二次及以后打开照片时，若全尺寸大图较慢，缩略图阶段的布局盒锁在缩略图 load 事件上被上次换源残留的 pendingUnlock 监听摘除——监听触发后只清槽位变量、未从 img 摘除（槽位为 null 后 clearPendingUnlock 再也摘不掉它），幽灵监听在后续每次打开/切图的 load 事件上重复执行摘锁，缩略图以自然尺寸（w_800）展示、远小于宽屏 contain 拟合目标，大图就绪换源后盒瞬间铺满（宽屏下从约 800px 跳到 1500px+，窄屏两者相近不可察觉；仅在大图较慢、等待期可见时发生）——pendingUnlock 注册改 `{ once: true }` 触发即自摘除；同槽位模式的 pendingFirstLoad（首开恢复监听、两处注册）同法加固（幽灵会提前恢复 opacity/揭示面板文字）；**同类第三处一并修复**：滑动回弹 snapBack 的收尾监听在回弹 0.2s 内被 reset（打开/关闭）清掉过渡后 transitionend 永不触发、收尾残留——在下次切图滑出的 transitionend 上提前恢复图片区裁剪并清空过渡——收尾监听入槽位、reset 摘除
- **超宽屏缩放目标大于展示图自然尺寸（换源后图像缩水）**：contain 拟合目标（如 4K 上 2020×1349）大于展示图自然尺寸（w_1920 → 1920×1280）时，布局盒锁把缩略图放大过头、换源后自然尺寸接管盒瞬间缩回——缩放目标与布局盒锁改按展示图自然尺寸封顶（拟合盒先 clamp 到自然尺寸再 contain 拟合，与换源后 CSS 的 max-width/max-height contain 口径一致；目标宽高比优先取自然尺寸比例而非缩略图矩形比例——网格单元取整差在封顶边上残留的亚像素偏差一并消除），最大显示到自然尺寸、不再放大，换源后盒零跳变；自然尺寸由作品卡 width/height 属性（photo.toml 真实像素尺寸）与展示 URL 宽度档位（w_1920/w_1280）推导（OSS lfit 仅按宽度封顶），无尺寸属性的旧数据不封顶保持原行为；普通屏 contain 拟合小于自然尺寸、封顶不生效
- **SPA 导航与 ?p= 灯箱 URL 语义修复（前进/后退不恢复灯箱、首批 ?p= 直达静默失败）**：① 导航关灯箱的 close 无条件执行「replace 移除 ?p=」——此时 location 已是导航目标地址，目标含 ?p= 时（按 Back 回到 ?p= 条目再 Forward）恢复条目的 p 被抹掉、历史被改写，灯箱按设计应恢复却不恢复——close 增加 keepUrl 选项、SPA 导航钩子保留目标 URL 的 p（按钮/Escape 关闭照常清理），随后 openLightboxFromUrl 恢复（URL 已一致时规范化比较自动跳过、不产生多余历史）；② 首批照片（未进待加载队列、仍在揭示布局链上）的 ?p= 恢复在揭示完成前点击、collect 因无 src 跳过——点击落空静默失败——目标仍隐藏且布局链在途时等链完成再打开，滚动入视口与缩放浮现与深位置路径一致
- **SPA 并发导航守卫与瀑布流代次复检（两处竞态）**：① 快速连点/加载中按 Back 会启动并行 loadContent——各自 fetch、各自写主内容区，最后 resolve 者胜，地址栏与内容可错配（URL 是 B、内容是 A）——模块级导航代次在每次导航递增，各 await 恢复点校验，被取代的旧导航静默退出（失败路径同样守卫，不回退到陈旧 URL）；② revealBatch 的代次校验只在测量 await 前一次——800ms 测量窗口内点筛选，旧批次恢复执行后向新集合的 _rows/_shownItems 写入负 start 幽灵记录，旧作品随行容器在下次跨断点 rebuildAll 被整棵移除、永久丢失（直到刷新）——await 恢复点复检代次放弃本批
- **SPA 换页观察器/监听泄漏与计数动画、测量缓存修正**：① 懒加载 imageObserver 与首页分类卡片 observer 换页不 disconnect——旧页面中未进入视口的图片永不 intersect、不被 unobserve，观察器对目标持强引用、随导航累积持有已脱离文档的 img/卡片子树（含已解码位图）——每次初始化先断开旧观察再重建；② 返回顶部按钮早退先于拆线——跳到无按钮页面后旧滚动监听仍挂 window、闭包持有已销毁按钮——拆线先于早退（与无限滚动同约定）；③ 筛选计数动画多实例并发——快速连点启动多个 rAF 循环交替写同一 textContent、数字闪烁——单槽位取消旧动画；④ 瀑布流比例测量 4s 超时把兜底比例永久写入缓存——后续 resize 重排与尾行合并永远沿用错误比例——超时不写缓存（兜底只影响本次排布）、图片就绪/失败后照常写入真实比例供慢速校正重排

## [0.18.0] — 2026-10-14

### Added
- **灯箱缩放浮现（首开动画）**：点击瀑布流作品，灯箱主图从缩略图视口矩形（同框、同位置）FLIP 放大过渡到居中布局位（0.35s，与全站 FLIP 同曲线同时长）——视觉载体先用已缓存的网格缩略图 w_800（即时解码、零等待、无转圈），动画结束后后台预载全尺寸 w_1920/w_1280 换源（失败保留缩略图；换源校验打开代次，连切/关闭期间作废防串图）；目标矩形由照片宽高比对图片区（扣除 padding）contain 拟合得出、不依赖大图解码时机（sx/sy 独立映射盒矩形，宽高比舍入差被吸收）；容器跳过 0.3s 淡入直显（缩放本身就是揭示，关闭淡出保留）；毛玻璃背景贯穿动画淡入、面板文字与辉光于动画完成时淡入；`prefers-reduced-motion` 与缩略图不可见（`?p=` 恢复的深位置照片、视口外）回退既有淡入；切换路径（滑动/箭头）不变；动画封装为 **lightbox-zoom** 模块（纯 FLIP：start/cancel，transitionend 收尾清理内联残留）；开发期修复（并入本条）：打开时信息栏闪烁——revealSynced 的 1→0 隐藏写入带样式表 opacity 过渡，容器直显后淡出斜坡被看见（旧路径被容器淡入掩蔽）——隐藏写入改无过渡直切、揭示时恢复过渡再淡入、关闭兜底清理内联残留；电脑端缩放途中尺寸跳变——打开时抽屉残留 is-open 的收起使图片区 padding-top 2.5em→1em 过渡（0.4s）叠在缩放（0.35s）上、内容盒高度中途变化（高受限照片 laid-out 盒随之变大）——缩放期间冻结图片区过渡、结束/取消时恢复；起点与缩略图错位——目标矩形居中误用完整区宽而非内容盒中心（桌面非对称内边距 5.5em/2em 下偏移 1.75em）——改按内容盒居中；换源瞬间尺寸跳变——主图 src 为缩略图时其自然尺寸（800×534）封顶 width/height auto 的替换元素：大屏上缩放只长到缩略图自然尺寸（「先增大到一个范围」）、换源全尺寸后自然尺寸接管、盒瞬间按 contain 拟合重排铺满（「突然就铺满了」）——缩放期间给主图显式 width/height（px）把布局盒钉死为 contain 拟合目标（显式尺寸覆盖自然尺寸、换源窗口盒恒稳定），全尺寸元数据就绪后摘除、自然尺寸接管（亚像素差），打开/取消/失败路径兜底清理；全尺寸预载提前到点击瞬间（旧时序：开箱即下载）——此前安排在动画结束后、与 w_1024 分析探测同窗竞争带宽（直方图加载变慢的根因），提前后探测错峰；换源就绪即执行无需等动画（盒锁保证途中换入无视觉变化），动画进行中失败不摘锁防盒塌缩；右侧缩略图放大途中被图片区裁剪——overflow:hidden（为水平滑动切图而设）把伸入面板区域的图片裁掉、观感如被信息栏遮挡——缩放期间临时放开裁剪（面板透明、文字此刻均隐藏，无遮挡冲突），动画结束恢复（辉光淡入前复原，blur 溢出不闪变）；宽屏竖分隔线整条移除——1px 细线分隔作用弱（面板暗底与照片边缘的明暗反差已是清晰边界），却引发开合闪烁/关闭滞留/缩放与向右切换的裁剪观感等四轮动画边界处理——移除后相关复杂度全部消失（面板 left 边框不再恢复）；切换滑出/滑入与水平拖拽跟随期间放开图片区裁剪——图片越过面板区域完整显示（面板透明、文字在 DOM 后位浮于图片之上），滑入完成/回弹/垂直交还/复位时恢复——向右切换不再有「被信息栏遮挡」的观感；桌面图片上下居中——基础态底部 2.5em（窄屏抽屉辉光衰减空间）使内容盒中心偏上 0.75em、图片靠上——桌面 MQ 覆盖 padding-bottom 为 1em 与顶部对称（桌面无抽屉、辉光裁切边缘在屏幕底缘压暗底不可见），缩放目标矩形运行时读 padding 自动跟随；**九角度审查轮修复（并入本条）**：缩放中切图面板文字消失（isSwitch 恢复揭示态）、slideInDone/换源解锁/首开 load 三类陈旧监听改槽位管理（open/close 双清）、snapBack 无位移幽灵监听（同步收尾）、full.onerror 补代次守卫且失败保留锁、缩放首开补转圈与 zoomPending 揭示门控、flipLayout 收尾定时器入 state 槽位防 SPA 后空解引用、轮播自动播放定时器模块级管理防 SPA 堆叠、AVIF 兜底补游离 Image 实例级回退（预载/探测/全尺寸三处）+ hero 首图内联兜底 + 背景层重试在途不删层 + 删除按 URL 防重（复用主图元素重开破图）；关闭后重开另一张照片瞬间闪现上一张——换 src 后旧照片像素保留到新缩略图解码完成、opacity 却立即置 1（解码空窗内显示旧图）——未就绪时保持隐藏并转圈、就绪后 load 恢复，恢复监听入 pendingFirstLoad 槽位（关闭/重开/切图摘除、防陈旧监听跨打开重放；缩略图失败由全尺寸换源的 load 兜底恢复 opacity、不黑屏）
- **深位置照片 `?p=` 直达恢复 + 瀑布流揭示批次串行化**：带 `?p=` 的照片在无限滚动未加载到的深位置时不再静默失败——按分页连续揭示至目标进入已显示集合（新增 instant 揭示：跳过逐张淡入与转圈、全批即时就位），再滚入视口打开（缩放浮现动画有可见缩略图作起点、关闭灯箱后停留在目标照片处）；被筛选隐藏的目标静默放弃；revealBatch 挂网格级链串行执行布局——并发的揭示批次（筛选恢复/深层恢复/无限滚动）交错执行会互相污染尾行合并与行划分；筛选重启递增网格代次（_gridGen），在途批次的布局与淡入计时器全部作废（防旧批次污染新集合、提前揭示新队列作品）
- **瀑布流作品卡键盘可达**：作品卡补 `tabindex`/`role="button"`/`aria-label`——焦点在卡片上时 Enter/Space 打开灯箱（与鼠标点击同管线；Space 拦截页面滚动、卡内组照图标链接不拦截、灯箱激活时由既有键盘处理接管）；焦点环沿用全站 `:focus-visible` accent 描边，无需新增样式
- **加载更多转圈缓存感知**：批次首图探测与 700ms 转圈并行——已缓存（回看/二次加载）时解码瞬间完成、提前揭示不再空等转圈；慢网首访探测迟迟不就绪、仍走完整 700ms 节奏（探测单图、同 URL 在途请求浏览器自动合并、无重复下载；探测失败不阻塞揭示）
- **图片 CDN 预连接**：head 新增图片服务域名 `preconnect`（域名由 `hugo.toml` 的 `imageCDN` 配置驱动、全站生效）——首屏缩略图/轮播图/灯箱图同域，DNS/TCP/TLS 提前建立，hero 预载与瀑布流首批缩略图省一次连接往返（普通 `<img>` 加载不带 CORS，无需 crossorigin）
- **瀑布流缩略图解码前占位底色**：`.photo-img` 补 `--color-bg-secondary` 背景——宽高属性已使盒子形状正确，图片加载/解码期间显示淡色占位而非空白块，明暗主题随变量自动切换
- **SPA 导航顶部进度条**：页面切换期间原无任何加载指示（淡出后 fetch 窗口最长 10s 无反馈）——顶部新增 2px 强调色进度条（`--z-progress` 高于固定导航、惰性创建、pointer-events none）：导航开始快速推进至 25% 后缓慢蠕动至 80% 保持（fetch 无 Content-Length、模拟推进），内容替换完成后冲至 100% 停留后淡出收起；失败/超时回退完整导航整页重载自然重置、快速连点重置重启（收尾两级定时器入模块级槽位、startProgress 先作废旧收尾链——旧定时器不会熄灭快速连导的在途进度条）；减弱动态下保留显示（功能性反馈，全局 reduce 兜底自动瞬时跳变）；初始页面加载不显示（浏览器自有加载 UI）
- **瀑布流卡片悬停信息**：卡片悬停时底部渐变遮罩 + 两行小字（第一行标题、第二行焦距·光圈，格式与灯箱 EXIF 一致，缺参只显示标题）——触屏无悬停（hover:hover 门禁防粘性 hover 闪烁）、详情仍由灯箱承担；渐变与文字色新增 :root token（`--photo-hover-overlay`/`--color-photo-hover-*`，与轮播顶部渐变同法）、图片相关区域不随明暗主题切换；aria-hidden（卡片 aria-label 已含标题）；减弱动态由全局兜底覆盖（不写模块级 reduce 规则）

### Changed
- **灯箱分析采样探测降档 w_800**：探测 URL 由 src 派生（`w_\d+` → `w_800`，保持 q_90 口径与 URL 形态）——采样体积较 w_1024 约降四成，统计口径对分辨率不敏感（直方图/色卡/影调均为聚合统计）
- **展示图全量切换 AVIF**：瀑布流缩略图/灯箱大图/轮播/分类与系列封面由 WebP 切为 AVIF（img-url.html 默认 format=avif，各调用点同步）——照片字节再省约三成；**OG/Twitter 抓取图保持 WebP**（微信/WhatsApp 等社交抓取器兼容性）；新增 **avif-fallback** 兜底模块（document 捕获阶段 error 监听：format,avif → format,webp 重试一次，dataset 防循环，覆盖模板图与 JS 动态层）
- **首页轮播第 2+ 张懒加载**：第 2 张起改 data-src（首张保持 src + eager + fetchpriority，LCP 与 hero-preload 不受影响），carousel.js 在切换时确保目标与左右邻居已加载（预载领先于 1.2s 淡入过渡、切换无空窗）——首页首访少下载 1–2MB
- **全局滚动条样式**：页面滚动条原为浏览器默认——新增全局滚动条样式（0.5em、滑块两端圆角 `--radius-xs` 胶囊端、轨道随页面底色、滑块低对比灰、hover/active 渐入主色半透明档 50%/75%，逐档新增 `--color-accent-50/75` token 明暗主题同步声明）；Firefox 标准属性经 `@supports (-moz-appearance:none)` 限定仅 Firefox 生效（Chrome 121+ 同时支持两者且标准属性优先——直接声明会压掉 webkit 的宽度与 hover/active、滑块恒灰，开发期修复并入本条；libsass 不支持 @supports selector() 故用 Firefox 专属特性查询）；灯箱面板与筛选组的局部滚动条样式作用域独立不受影响
- **筛选无结果提示卡片化**：原无匹配时仅一行文字（.filter-empty 单调排版）——改为与分类空状态同款卡片（`.empty-state`：圆角虚线框 + 相机图标 + 标题文字），模板预渲染（渲染条件与筛选栏相同、bar 存在则节点恒存在）、筛选 JS 只切换 hidden（图标构建期生成零 JS）；删除 .filter-empty 旧样式（开发期修复：JS 兜底创建分支与 data-empty-text 属性为死代码，一并删除）
- **主题切换改用 View Transitions 快照过渡**：明暗切换是全页颜色突变的一次性巨大重绘（背景/卡片/文字/足迹地图数万路径），低端机可能掉帧——支持 `document.startViewTransition` 的浏览器（Chrome/Edge 111+、Safari 18+）改走整页快照交叉淡化（root 组 0.3s、与全站 --transition 同长；新旧态各光栅化一次、合成器淡化）；不支持与减弱动态偏好降级为既有 CSS 过渡路径（导航栏 theme-switching 0.3s 过渡 + 其余瞬时切换，行为不变）；首帧内联恢复主题脚本不动
- **字体样式表异步加载**：fontLinks 的两条第三方字体 CSS（jsdelivr 自建字体 + Noto Serif TC）原为 render-blocking——首访第一帧要等两个第三方请求各一个 RTT——改为 `media="print"` + onload 切换的异步加载（两条字体均已声明 `font-display: swap`：首帧以回退字体渲染、字体到达后渐进换字）；preconnect 保留、默认回退分支同法处理
- **瀑布流网格照片关闭模糊渐清滤镜**：`img[loading="lazy"]` 的 blur(0.625em)/opacity 0.6 原全局套用——网格每批揭示 12 张同时进入视口，GPU 为每张并发建模糊纹理、栅格化尖峰叠在逐张淡入动画上（低端机掉帧，且每加载一批重复一次）——网格照片整体关闭（揭示已由 `%reveal-entry` 卡片淡入 + 占位底色承担），分类/系列封面与轮播保持模糊渐清（单批张数少、无尖峰）
- **灯箱邻居预载窗口扩至 5 张**：原严格只留当前 ± 1 邻居（3 张）——走开两张后回翻，被剪枝的照片要重解 10MB 位图（HTTP 命中）或缓存未命中时整张重新下载——窗口扩为当前 ± 2（去重、排除当前图，双照片集合不重复预载），覆盖最常见来回翻看；严格限窗防累积解码位图（5 张 ≈ 50MB）；预载引用在途（complete=false）时同样保留（开发期修复：在途重建会丢弃进行中的下载/解码、慢网下同一张 10MB 图解码两次——仅失败态换新重试）
- **灯箱切图集合扫描缓存**：prev/next 每次切图全量扫描 DOM 重建作品集合（全量加载的大画廊约 2–4ms 同步阻塞、低端机滑动连切可能掉帧）——collect 结果加缓存，脏检查从网格既有状态**惰性推导**（网格元素身份 = SPA 换页、`_gridGen` = 筛选重启、`_shownItems` 数量 = 无限滚动揭示增长），O(1) 比较、零跨模块脏标记耦合、调用方不变；灯箱打开时在途批次揭示完成同样自动感知；可预览行为无变化（开发期整理：网格状态读取抽 `readGridState` 唯一口径供脏检查与快照共用、`isGridDirty`/`cachedShownCount` 命名对齐）
- **圆角梯度补细圆角档位**：0.17.0 统一时细线端点（0.0625/0.125em）刻意豁免在梯度外——现补 `--radius-2xs`（0.125em）档位，全局 `:focus-visible` 焦点环与灯箱影调占比条改引用该 token（0.0625/0.1em 两处更细端点仍不在梯度内、保持原样）；视觉零变化
- **灯箱照片 URL 历史语义收敛**：首开 pushState、切图与关闭 replaceState——原每张照片 push 一条历史（按返回键 URL 变而照片不跟随、翻看大量照片后历史被刷屏）；现灯箱只占一个历史条目：返回键 = 关闭灯箱（对齐参考站行为）、切图不刷历史且地址栏始终为当前照片、关闭 replace 移除参数不残留「灯箱已关但 URL 带 ?p=」的过期状态；`?p=` 直达恢复路径不变（URL 一致时规范化比较自动跳过、不产生多余历史）
- **灯箱 JS 再拆分（三模块）**：lightbox.js 拆出 **lightbox-switch**（切换管线：open/close/prev/next 状态机、滑入滑出动画、pending 监听管理、activeGlow 编排）、**lightbox-analysis-control**（分析区开合控制：setOpen 展开收起、rAF 收起位置补偿、关闭静默重置）与 **lightbox-collection**（作品收集/邻居预载缓存/照片 URL 同步）——lightbox.js 只保留元素查询、模块组装、renderPanel 与事件监听（约 250 行接线层）；跨模块接线收敛为单向：switch 经 onSwitchStart/onClose 钩子由 lightbox.js 接往 analysisControl、展开分析经 analyze 回调注入（两个新模块互不引用），swipe 的 getGlow/onSwitch 经惰性闭包指向 switch 方法（事件期求值）；顺带移除 close() 中 resetAnalysisState 之后的冗余 cancelCenterComp（reset 内部已调用）；行为零变化
- **足迹地图 JS 拆分（三模块）**：footprint-map.js（809 行）拆出 **footprint-geometry**（纯函数几何库：等距圆柱投影 fitProjection/project、增量重投影仿射矩阵 matrixFrom、网格/陆地/省国区块路径构建、区块 bounds 计算——computeBounds 的省名映射改经 nameOf 回调传入，零数据依赖）、**footprint-map-data**（数据读取：页面 JSON 解析、三份几何 fetch 记忆化与失败重置、繁简省名映射 provinceNameOf）与 **footprint-tooltip**（弹层工厂：render/交叉淡入淡出/隐藏计时，返回 cleanup/hide）——footprint-map.js 保留状态生命周期、build() 编排、增量重投影、布局 FLIP 与区块点击跳转（约 340 行）；引用严格单向（map → 三个新模块、tooltip → utils、geometry/data 零依赖）；行为零变化
- **灯箱 SCSS 拆分（五 partial）**：_lightbox.scss（1046 行）拆为 **_lightbox-core**（容器/暗色主题变量/毛玻璃背景层/主区与顶栏/%lightbox-ctrl 控件/断点切换动画/宽屏主区横排）、**_lightbox-image**（图片区/主图/辉光层/加载转圈/宽屏 padding）、**_lightbox-panel**（面板/标题/胶囊/简行/详情区与滚动条/底部箭头/EXIF/中屏 meta·EXIF 双列/宽屏面板与 is-fit）、**_lightbox-analysis-control**（触发行/分析区容器/收起按钮/reduced-motion 直切）与 **_lightbox-charts**（直方图/影調/飽和度/色相图表/%chart-note/區域系統/占比条/色卡/故事/中屏图表双列/宽屏占比行恢复）——与 JS 模块一一对应；媒体查询按归属拆块（769–1000 拆 meta·EXIF 与 charts 两块、1001+ 拆 main/img-area/panel/tonal-stats 四块，选择器互不重叠），每个 partial 内保持基础态在前、MQ 在后（同源覆盖顺序不变）；.lightbox-main 基础态留在 core 防跨 partial 覆盖；声明逐字搬移（diff 核对零遗漏）、编译产物行为零变化

### Fixed
- **CSS 动画无全局减弱动态兜底**：prefers-reduced-motion 处理原逐模块分散、多处遗漏（跨断点导航滑入滑出、首页向下箭头无限弹跳、轮播进度条无限填充、入场 fadeIn 等无任何降级）——新增全局兜底（reduce 下全部 animation/transition 时长归零、无限循环收一次）与白名单（两处加载转圈为功能性状态指示保持旋转——显式重声明 `animation: spin 0.8s linear infinite !important`；开发期修复：`revert` 回滚到用户/UA 来源、跳过作者声明致转圈静止，改为显式重声明；新组件不再写模块级 reduce 规则，悬停信息的局部规则已删除）；足迹地图点迹与现状一致（reduce 直显无弹入，不豁免）；author !important 同样压过普通内联 transition 声明——JS 内联过渡时长也被归零，与各模块 JS 侧检查同向构成双重保险
- **SPA 页面切换与 SW 导航无超时控制**：弱网下 fetch 连接挂起（既不 resolve 也不 reject）时，SPA 切换停在淡出后的空白主内容区、硬导航停在浏览器加载态——page-transition 导航 fetch 加 AbortController 超时（10s，abort 同时中断正文流读取、正常路径 finally 清理计时器），超时走既有完整导航回退（浏览器自带加载指示）；SW 导航分支同款 AbortController（超时 abort 中断请求与正文流、settle 后必清计时器——败方请求不残留僵尸连接、定时器不挂死），超时回退运行时缓存/缓存壳（非导航资源不加超时——单个资源失败不阻塞页面呈现）；超时值经 baseof.html 单一来源注入（js.Build params + ExecuteAsTemplate dict，两处 JS 不再各自声明、同值由构建保证）
- **轮播指示器标题 innerHTML 拼接**：照片标题（photo.toml 的 alt，自由文本）未转义直接拼进指示器 innerHTML——标题含 `<`/`&` 等字符会被浏览器当标签/实体解析、显示错乱甚至内容被吞——标题改经 textContent 写入（骨架 innerHTML 不含任何动态部分）；无限滚动的「已展示全部」完成文案（i18n）同法加固，全站动态文案统一不经 HTML 解析
- **iPad 触碰足迹地图区块时悬浮窗闪现**：弹层悬停门禁用设备级 `(hover: hover)` 能力查询——iPad 桌面级浏览/外接键鼠等配置下匹配为真，手指触碰的 pointerenter 被放行、点按跳转前的空窗内弹层闪现一下——改为按**事件指针类型**判定（`pointerType='touch'` 不显示，鼠标/触控笔悬停照常），混合设备各输入路径行为正确
- **滑动切图提交瞬间辉光跳回中心、与主图错位**：open() 的 swipe.reset 与 slideStyle 目标写入之间有一次 offsetWidth 强制回流，把辉光的过渡起点钉在 reset 后的归位值（中心），而主图起点正确落在拖动位置——滑出全程辉光落后主图约一个拖动距离（该路径仅 Android 真机滑动可见：iOS 整体禁用辉光、桌面端滑动模块只响应 touch）；修复：滑动提交把拖动位移 dx 经 onSwitch 传出，slideStyle 增加显式起点参数——先无过渡把主图与辉光落位到拖动位置并强制提交（双相提交），再写目标值与过渡，两元素共用同一起点、与中间是否发生布局读取无关；箭头/键盘路径不受影响
- **单照片集合滑动提交瞬间跳回**：无可切换目标时 prev/next 以 swipe.reset 原地清空内联样式、图片从拖动位移瞬间跳回中心——改为复用 snapBack 的 0.2s 回弹动画（与未达阈值路径同款，snapBack 随模块导出）
- **减弱动态（prefers-reduced-motion）下切图卡死**：滑出/滑入过渡为 none 时 transitionend 不触发——滑出监听永不回调、切图卡在滑出态（箭头/键盘/滑动全部路径）；修复：滑出完成逻辑提取为 swapIn，reduced-motion 跳过滑出等待直接换图（滑出位移从未渲染——同一任务内完成换图），startSlideIn 在无过渡时同步收尾（switching 复位、内联残留清理），辉光淡入走既有 reduced 分支

## [0.17.0] — 2026-10-13

### Added
- **首页轮播首图预加载**：首图为 LCP 元素，新增 hero-preload partial——仅首页在 head 内输出 `<link rel="preload" as="image" fetchpriority="high">`（与轮播 img 同 URL，浏览器自动复用不重复下载），请求早于 CSS/JS 解析与 body 扫描发起；轮播首张 `<img>` 同步加 `fetchpriority="high"` 优先级提示
- **站点地图与 robots.txt**：hugo.toml 显式声明 `[sitemap]`（weekly / 0.5，Hugo 内置生成 /sitemap.xml，仅页面 URL、不含图片地址——OSS 额度保护）；`static/robots.txt` 静态文件（Allow 全部 + Sitemap 指向，无需模板机制——含站点自有域名、放站点根而非主题）；robots/sitemap 供搜索引擎抓取全站页面
- **照片结构化数据 JSON-LD**：新增站点级 `WebSite`/`Person`（全站 head，作者信息含头像）与照片页级 `ImageGallery`/`Photograph`（全部作品/分类详情/系列详情/地点详情/系列与分类目录封面，构建期生成零 JS）——每张照片输出名称/描述/拍摄日期/拍摄地点/EXIF 参数（schema.org ExifData：机身/镜头/焦距/光圈/快门/感光度）/关键词/作者；**不含任何图片 URL**（搜索引擎只获得元信息文本、不收录照片地址，避免抓取 OSS 原图消耗流量额度）
- **灯箱照片独立 URL**：每张照片对应 `?p=照片名` 参数（与筛选同款 pushState——地址栏实时更新、返回键可回退照片历史）——打开/切换照片写入、关闭移除，与筛选参数互不干扰（筛选同步保留 p、灯箱同步保留筛选参数）；照片唯一标识取卡片 `data-slug`（src 文件名，构建期写入）；带 `?p=` 的 URL 页面加载/SPA 跳转后自动恢复对应照片的灯箱（无限滚动未加载的深位置照片暂不恢复）
- **灯箱触屏滑动切图**：新增 lightbox-swipe 模块——图片区水平滑动切换照片（跟随手指拖动、位移超过 100px 提交切图：右滑上一张/左滑下一张，提交后与左右箭头同款动画——从当前拖动位置过渡到 12% 滑出 + 淡出 + 毛玻璃背景渐变，未达阈值回弹归位；垂直滑动仍归窄屏抽屉展开/收起）；方向仲裁经 getVerdict 挂点驱动抽屉（未决期抽屉冻结、垂直交还、水平接管结束拖拽——左右/上下不同时响应、无回滚抖动；水平接管阈值 20px、垂直交还阈值 8px）；辉光随主图同步位移（滑动跟随与滑入动画共用主图 transform，提交后由 slideStyle 管线接管）；touch-action:none 阻止原生手势干扰；关闭/打开灯箱时复位手势与内联残留（拖动中关闭后重开图片错位）

### Changed
- **恢复明暗主题切换**：头部主题切换按钮（太阳/月亮图标过渡动画、localStorage 持久化带 try/catch 降级、首帧前内联脚本恢复存储主题避免闪烁，默认暗色），`color-scheme` 随主题切换（UA 滚动条/表单控件联动）——**亮色主题整套冷调色板**：页面背景 #f0f3f7、卡片 #f8fafc、二级背景 #e2e6ec、文字 #1c1f26 / #585e68 / #666c7a、边框 #d2d7e0、强调绿 #2f7068、亮色地图分界线 #a4aab4，全部经 :root 分量变量引用、对比度全过 WCAG AA；**首页顶部强制暗色导航**：透明阶段导航颜色（文字/下划线/主题按钮悬停）与暗色主题逐值一致（取 :root 固定暗色分量 `--dark-rgb-*`，与暗色 --rgb-* 单源），滚动出背景后随主题过渡；子导航面板与窄屏菜单面板内文字始终随主题；SPA 跳转同步 body 类（classList.toggle is-home、幂等）并在同步瞬间抑制头部颜色过渡（新页淡入期间白字压米色底不可读）；窄屏菜单展开时点主题按钮不收起菜单；**图片相关区域不随主题切换**：灯箱组件内重新声明被亮色主题覆盖的语义变量（文字/背景/边框/图表配色固定为暗色分量）；首页轮播背景钉死暗色、进度条绿色固定暗色分量（顶部渐变遮罩保持暗色保证透明导航可读）；**足迹地图 SVG 全部颜色过渡移除**（明暗切换零光栅化负担——陆地/省国数万坐标点路径逐帧重绘是切换卡顿根源，交互态同样瞬时切换）；主题切换瞬间导航栏经 `html.theme-switching` 临时恢复 0.3s 时间过渡、与全站渐隐同步
- **SCSS/JS 结构整理（2026-10-12 审查轮）**：新增 `%card-surface`/`%pill-ghost`/`%pill-active`/`%lightbox-ctrl` 占位符与 `@mixin card-hover`、`--shadow-card`/`--shadow-pop`/`--space-page-top` 单源 token、`--transition-fade`（原 color/bg/border/opacity 四同值变量合并）；六处卡片表面、五处区块标题、幽灵胶囊、灯箱控件按钮改统一引用；JS 侧 URL 状态提炼 utils.pushQueryState（灯箱/筛选共用、规范化比较防乱序参数重复历史）、辉光 spawn 内聚、省/国区块构建合并 buildRegionLayer、swipeRef 桥接删除、takenOver/state.aspect 等冗余清理；同版新功能的开发期修复（滑动单照片复位、导航关灯箱、抽屉拖拽起点、slug 兜底删除、SW 缓存键统一、theme-switching 定时器等）已并入各 Added 条目
- **灯箱 JS 拆分**：lightbox.js（828 行 → 584 行，非空行口径）拆出三个独立模块——lightbox-meta.js（元信息面板：简行/EXIF/胶囊渲染）、lightbox-backdrop.js（毛玻璃背景层栈）、lightbox-glow.js（辉光层栈）——均为「传入元素引用的工厂函数」模式，与既有 drawer/analysis 模块一致（同版新增的 swipe 同模式）；lightbox.js 只保留编排（状态机/切换管线/open/close/URL 同步），行为零变化
- **Service Worker 导航缓存去查询串**：`?y=`/`?p=` 等客户端状态参数服务端返回同一份 HTML——导航缓存键改为仅 `origin + pathname`（写入与离线回退同键），避免每个筛选/照片 URL 组合产生重复 HTML 条目挤占运行时缓存配额；去查询串的页面一旦缓存过、离线可直接打开
- **全站圆角梯度统一**：:root 新增圆角单源（`--radius-xs` 0.25em——瀑布流作品卡**锁定值永不变**、`--radius-sm` 0.5em、`--radius-card` 0.75em、`--radius-pill` 50em），全站引用替换散落的 7 种字面量（0.1/0.2/0.25/0.3/0.375/0.5/0.75）——作品卡/下拉面板/代码片 → xs、弹层/小按钮 → sm、卡片/大容器 → card；**胶囊统一为 --radius-pill 50em**（原 %pill 50em 与灯箱 9999px 混用，统一 em 与全站单位体系一致、随字体缩放同步缩放）；圆形（50%）与细线端点（0.0625/0.125）不在梯度内、保持原样
- **导航栏透明→不透明改为随滚动程度渐变**：背景/底边线/阴影不透明度由 JS 按滚动距离写入 `--header-progress`（50px 走完 0→1，约 3em——导航栏触到页面标题时已完全不透明）、随下拉程度连续变化，不再受时间过渡控制；`is-scrolled` 保留为文字切换信号（进度 0.5 处切换——亮色首页顶部白字在背景过半前换回主题文字）；主题切换瞬间经 `html.theme-switching` 临时恢复 0.3s 时间过渡、与全站渐隐同步
- **导航栏滚动态加阴影**：滚动出背景后（`.is-scrolled`）导航栏下方新增淡淡投影 `0 0.15em 0.6em rgba(黑, 0.06)`（过渡列表本就声明 box-shadow 0.5s，随背景同节奏渐入）；顶部透明阶段不加、窄屏菜单展开时（`.menu-open`）随底边线一并隐藏——面板与导航栏合为一体不留阴影缝；**窄屏菜单面板展开态（`.site-nav.active`）底部同款淡投影**，开合过渡列表同步补 box-shadow 0.5s 与背景同节奏
- **瀑布流作品卡悬停阴影收紧**：悬停阴影由 `0 0.75em 2em rgba(黑, 0.2)`（偏移与模糊范围过大）改为 `0 0.25em 0.75em rgba(黑, 0.15)`——小偏移小模糊、紧贴卡片下方
- **足迹页只保留地图、点击区块直达详情页**：移除右侧地点预览面板（模板/样式/JS renderPreview 全清理，i18n footprint_preview_* 两键删除）——点击省/国区块经站内 SPA 管线直接跳转地点详情页（合成 `<a>` 点击复用 page-transition 拦截）；悬停弹层（地名/张数/年份）保留；布局改全宽单图（桌面视图高 0.45×宽、窄屏锁定 0.75，CSS 兜底 aspect-ratio 5/3），图例居地图下方
- **足迹地图高度随屏幕宽度连续变化（窄屏锁定）**：视图高宽比按框宽线性插值（`targetHForWidth`：≤768px **锁定 0.75** 竖屏友好、768→1200px 线性插值至 0.45 一屏看全、≥1200px 取 0.45）——桌面拖动窗口时经增量重投影逐帧跟随、连续形变无跳变；旋转（orientation 类型变化）带来的一次性大跳变经布局 FLIP 平滑过渡；`MIN_H` 随之下调至 400；经纬线改细虚线（地图分界线色 75% 不透明 + 2/3 短划、round 线帽，比陆地块体淡一档但清晰可辨）
- **足迹地图触屏不再显示弹层**：触控平台无悬停逻辑，点按区块直接跳转详情页——移除触屏点按常驻弹层机制（onTap/touchDismiss/touchShown 全套与 Escape 监听一并清理），弹层仅桌面悬停与键盘聚焦显示
- **全站页脚间距统一为 3.5em**：首页以外页面的正文底部留白过大（关于/足迹 6em、系列/分类目录及「其他系列/分類」区块 5em、系列详情 4–5em，加页脚 margin-top 2em 合计 6–8em，与首页 3.5em 不协调）——各页面正文底部留白统一为 1.5em（与页脚 2em 合计 3.5em）：画廊/地点详情（masonry-container，宽窄屏一致）、系列详情（series-story）、系列/分类目录与「其他系列/分類」区块（section-list-grid）、关于/404（about-container）、足迹（桌面分栏布局与预览面板）
- **足迹地图照片点迹错峰入场**：构建完成后光点不再与地图一次性齐显——每组点迹（光环 + 核心）按序号注入 `animation-delay`（起播 80ms、10ms 步进）波浪式淡入，地图几何先于光点呈现；用 CSS animation（而非 transition + 类切换）保证首帧必从 0 起播；`prefers-reduced-motion` 时直显不动画；SPA 返回足迹页时重播

### Fixed
- **iPad 竖屏加载后转横屏新区域经纬线缺失**：网格线按首次构建的视图范围一次性生成，投影放大（旋转/拖拽后视图范围变大）时新露出的区域没有经纬线——现增量重投影时按新投影**重建网格线**（线数恒定、步长 10°、成本可忽略；陆地/省国为全量几何、仍走矩阵变换不受影响）
- **iPad 筛选后地址栏不实时更新**：iOS Safari 对 `history.replaceState` 不刷新地址栏显示（状态已写入、刷新后才可见，setTimeout 延时同样无效）——改为 **pushState**（全端实时更新）；筛选历史入栈、返回键可逐步回退筛选（page-transition 的 popstate 恢复已支持）；URL 与当前一致时（加载时恢复筛选）不推历史
- **筛选 URL 问号前带尾斜杠**：先试去尾斜杠写法（`/gallery?y=2026`），iPad 实测刷新后被服务端 301 补回斜杠、无法存活——改回站点的目录式规范形态（`/gallery/?y=2026`），与全站规范 URL 一致、刷新前后无差异（iOS 折叠地址栏只显示域名、replaceState 即时生效但完整 URL 需展开地址栏才可见）

## [0.16.0] — 2026-10-11

### Added
- **足迹地图精细化**：陆地几何从 110m 升级为 **Natural Earth 10m**（`land-10m.json`，277KB，海岸线轮廓大幅变细），新增**中国省级边界线图层**（`provinces.json`，304KB，34 个省级单位含港澳台、0.005° 细量化轮廓平滑，剔除十段线/插图要素）与**海外国家边界**（`countries.json`，按映射过滤如「日本」，远洋小岛按环包围盒 <0.4° 丢弃、主岛链保留）——省界为纯描边细线（`--color-border` 0.4 宽、0.65 透明度，比海岸线更淡一档），图层插于陆地与网格之间，随陆地同款增量重投影、加载失败仅降级（网格+光点/陆地照常）；数据管线为 **`tools/map-data/generate-maps.py`**（下载缓存 tools/map-data/vendor 不入库、DP 简化、量化口径写入 `{quant, data}` 文件头由渲染端还原，预算陆地 350KB/省界 500KB/国家 300KB）
- **足迹地图交互重构**：地点级光点改为**省份/国家区块**（每个有照片的省/国为独立填充区块，悬停提亮、点击唯一选中并更新预览面板——面板卡片样式与旧光点版一致；无照片地区中性填充不可交互；**弹层锚点改为指针位置**，凹形区块（如內蒙古）不再漂移）；全部照片坐标形成**点迹**（光环 + 核心两层、纯展示、pointer-events none）；视图范围 = 照片点迹 ∪ **有照片省份的完整包围盒**（省份完整可见；海外国家不并入包围盒、随照片点自然呈现）
- **照片坐标字段**：相机无 GPS，photo.toml 新增可选 `address`/`lat`/`lng` 字段，`tools/geocode/geocode-photos.py`（高德地理编码，key 走环境变量 `AMAP_KEY` 或 `tools/geocode/config.json`（已 gitignore），350ms 间隔串行、可重复运行，坐标写入 address 行之后；**海外地址高德不覆盖时自动经 OSM Nominatim 兜底**，兜底网络不可达时手工填写坐标）把详细地址转成经纬坐标；**坐标字段当前保留备用、不参与展示**
- **站点工具并入仓库并统一为 Python**：照片预处理管线自外部仓库并入 **`tools/photo-pipeline/`**（照片目录经 pipeline_config.json 配置、photo.toml 直写 data/、FIELDS 白名单补 address/lat/lng）；站点脚本由 Node 迁移为 Python 并按功能分目录——**`tools/map-data/`**（地图几何生成，输出与旧版逐字节一致）、**`tools/geocode/`**（地理编码，key 走 config.json）、**`tools/backfill/`**（宽高回填）；全部零第三方依赖、复用 photo-pipeline 的 toml_utils 单一实现
- **關於頁照片參數檔案**：「拍攝檔案」統計區塊（構建期聚合、零 JS）——機身排行（按具體值聚合、數量降序，**數量 < 5 歸併「其他設備」**列於尾部）、焦距分佈（超廣角 ≤16mm 至 **超長焦 ≥200mm** 六檔、空檔隱藏）、光圈分佈（**標準光圈檔區間五檔**：≤f/4 / f/4–5.6 / f/5.6–8 / f/8–11 / ≥f/11、固定順序、空檔隱藏）、快門分佈（≤1/1000s 至 長曝 ≥1s 七檔，`1/N` 與裸秒數統一歸檔）、感光度分佈（**整百合併六檔**：≤100/100–200/200–400/400–800/800–1600/≥1600、空檔隱藏）、年度拍攝走勢（年份升序、**僅列出有照片的年份、`params.aboutStats.yearMergeBefore` 以前合併為「~2023」一項**，hugo.toml 可配置）；**兩列卡片、同行等高（grid 行內 stretch），窄屏（≤768px）切單列、跨斷點帶 FLIP 動畫**（與分類/系列卡片同款：JS 接管列數 + 20px 滯回 + 受控 FLIP，CSS 媒體查詢保留為無 JS 降級），**行間距與列間距同為 1em**；**頂部頭像/信息橫排↔豎排切換同步帶 FLIP 動畫**（CSS 媒體查詢切換佈局、RO 後佈局回調檢測、上一幀基準位置回放——與足跡地圖 flipLayout 同款經驗，動畫期間基準暫停刷新；**文字塊只平移不縮放**——其寬度跨斷點變化大，FLIP 縮放會把字形拉伸變形，頭像等圖片照常縮放）；**統計卡片跨斷點動畫完全不用縮放**（位移回放 + 真實寬高 px 過渡——寬高過渡每幀按真實佈局重排內容，卡內文字絕不拉伸變形）；**全部面板統計條統一對齊**（行內三元素經 display:contents 直接參與面板網格，標籤列全站統一 7.5em、標籤右對齊緊貼條形，短標籤不留死空檔；**數字列也全站定寬 2.5em 左對齊**——auto 數字列會按各自列表最寬數字錯位、折疊區與常顯區條形右緣不一致；右對齊時個位數字左側留大片空檔、與條形的視覺間隔遠大於左側，左對齊後數字緊貼條形、間隔恒等於列間距）；每行「標籤 + 條形（數量/面板最大值百分比）+ 數字」，條形 scaleX 交錯生長、面板 fadeIn 錯峰入場（**折疊區數據條不加生長動畫**——該動畫只屬於常顯行，展開時直接以完整寬度出現），面板超過 8 行自動折疊；**面板標題帶圖標**（機身=相機、焦距=focal、光圈=光圈葉片——站內既有圖標不動；**快門/感光度/年度按參考站改為計時器/儀表盤/趨勢線**，svg.toml 更新 shutter/iso 兩個鍵、新增 trend_up 一個鍵，其餘圖標不動），面板為帶邊框卡片（與全站分類卡片同款）、關於頁改為與全站同寬，長機身型號截斷懸停顯示全稱，全部顏色走 root 變量、`prefers-reduced-motion` 直切；**移除關於頁原有「相機/鏡頭/後期處理」設備清單**（hugo.toml 配置與模板/SCSS 一併清理），**燈箱 EXIF「設備」行更名「機身」**

### Fixed
- **触屏设备点按足迹地图光点无弹层反馈**：弹层（地名/张数/年份）此前仅由悬停/键盘聚焦触发——pointerenter 受 `(hover: hover)` 门禁挡掉、iOS 点按不聚焦链接，触屏上永不出现；现非悬停设备**点按光点显示弹层并常驻**（触屏没有「指针离开」可依赖，常驻至点按地图外任意处 / 页面滚动 / Escape / resize / 重建收起），点按经 click 触发（手指起手滚动不产生 click，无误显示）；悬停设备行为不变
- **iOS 点按地图光点无任何响应**：iOS 只向「原生可交互或声明 `cursor: pointer`」的元素派发 click，SVG `<a>` 不在其列（与 0.15.1「作品」子导航同一坑）——`.fm-dot-link` 补 `cursor: pointer`，点按光点恢复正常派发（预览面板联动与触屏弹层均依赖）
- **地图光点弹层消失瞬间无动画**：hideTooltip 移除 fm-visible 的同一帧同步置 display:none，淡出过渡无从播放（display:none 不能省——Chrome 中 visibility:hidden 的绝对定位元素仍计入可滚动溢出、缩窗会撑出横向滚动）——现先移除类触发淡出、过渡结束（0.3s，与 --transition 一致；减弱动态偏好时立即）再置 display:none，淡出期间重新悬停/点按会取消隐藏并从当前透明度平滑淡回
- **触屏点按换点时弹层交替瞬间完成**：常驻态下换点只改内容与位置，fm-visible 始终在、过渡无触发点——现换点走**交叉淡入淡出**：旧弹层克隆为幽灵元素在旧位置原地淡出，新弹层同时在新位置从 0 淡入（两段动画并行、无真空期，无头浏览器实测 150ms 处新旧透明度 0.22/0.78 同帧过渡）；幽灵垫在主弹层之下（后插入者在上，重叠时交叉感可见）、0.3s 后移除、pointer-events:none；**幽灵须先入 DOM 强制提交带类样式再摘类**（顺序颠倒时首次计算样式就是 0、淡出无从播放）；主弹层经「关过渡 + 内联 opacity 0 + 强制提交」同步复位后再渲染（不依赖 display:none 抑制过渡的 WebKit 行为）；同一光点重复点按跳过（避免无意义闪烁）

## [0.15.1] — 2026-10-11

### Changed
- **灯箱图像分析按需加载**：EXIF 下方新增「圖像分析」触发行（安静的灰色小字 + 下箭头、无框无底色不喧宾夺主，随元信息同组淡入）——图表区（影調/色卡/飽和度/色相）默认收起，**点击展开才探测下载 w_1024 采样图并逐像素统计**；打开与切图不再默认发起探测请求、不再与主图解码/滑入动画争抢主线程，首开与快速连切观感更快；展开/收起带 **max-height + opacity 过渡动画**（与抽屉同曲线同时长；展开走 class 兜底大值、收起先按当前可见高度内联定值再过渡——从固定大值收起会在动画前段无可见变化；`prefers-reduced-motion` 直切）；展开后触发行隐藏、**收起按钮移至分析区底部**（「收起圖像分析」灰色小字 + 上箭头、与触发行同缘左对齐），收起时信息栏**同步回滚到顶部**（与开合过渡同曲线同时长锁步、视口跟随内容收缩上移，不残留空白等待区），桌面端「放得下」的**居中判定在点击瞬间按收起后最终高度立即做出**（fitAdjuster 扣除正在收缩的分析区高度——最终总高在整个过渡期间恒定，同步居中且不翻覆，不等回顶结束才切换），居中采用 **unsafe center + 面板裁切 + 位置补偿**——内容仍高于面板的过渡帧保持居中布局（上下对称裁切），标题/标签按点击前位置实测做 transform 补偿（消除 is-fit 翻转瞬间的向上跳变，滚动出画面时为负值、补偿自动保持其不可见），补偿量为**纯实测驱动**（rect 减去当前补偿反推真实布局位、最终居中位由布局位逐帧实测估计——与 offsetHeight 整数舍入无关，起点精确连续、终点补偿恰好归零、全程无跳变），补偿量随收起进度锁步归零——标题从点击前位置平滑滑向居中位、与图表收缩同段动画，**收起恰为展开的逆向**（safe center 在溢出时顶对齐，居中运动会落到过渡末尾、呈现「收起完才开始居中」的拖尾）；**展开同理**——触发行不再 `display:none` 瞬间移除（内容骤减一行、居中块下移约半行），改为 max-height/边距/透明度随开合平滑收拢（纯 CSS、与图表区同曲线同时长）——布局高度变化连续、居中位移顺滑，展开方向无需 JS 补偿；收起时触发行复现的位移由收起补偿覆盖（实测点上提至触发行 class 切换前）；收起过渡改为**双内联值之间运行**（实测高度 px → 0px、强制 reflow 提交起点值）——与 class 移除同帧提交时过渡会从 class 的 80em 旧值起算、前段高度纹丝不动（启动延迟约 0.3s）的问题就此消除；**加载期不额外显示加载指示**——图表区照常展示（影調/色卡等区块标题与图表框即占位），数据就绪后直接填充，切图时旧图表保持显示、按既有形变过渡替换；展开态跨切图保持（同会话翻照片延续展开）、**关闭灯箱即重置收起**（下次打开回到默认收起、点击才加载）；**关闭期间强制重判「放得下」**（active 守卫跳过会残留过期的 is-fit=false——再打开时详情区 auto 边距把内容挤到中部、标题与 EXIF 之间出现大空隙）；**收起时触发行随开合平滑收拢**（不用 display:none 瞬间移除、上下内边距一并归零——border-box 下 max-height 压不缩内边距，残留内边距条会露出文字行中间一条）

### Fixed
- **iOS/平板窄屏「作品」子导航点不动**：两层原因——① 父项为普通 `<span>`，iOS 只向可交互元素（原生交互元素或声明 `cursor: pointer` 者）派发 click，`.nav-parent` 补 `cursor: pointer`；② **断点边界错位**：平板竖屏恰为 768px，CSS `max-width: 768px` 显示汉堡菜单、JS 却以 `min-width: 768px` 视为桌面端直接返回——两处 JS 断点对齐为 `min-width: 769px`（与样式表严格互补），手风琴可正常展开收起；③ **窄屏子导航展开后箭头不翻转**：hover-ready 只在进入宽屏时武装、回到窄屏不拆除——旋转/缩放往返后残留，配合触屏粘性 `:hover` 让更高特异性的 `transform:none` 规则恒压过 `sub-open` 的箭头旋转（点击导航栏外移走 hover 才恢复）——进入窄屏时同步拆除 hover-ready
- **iPad 横竖屏翻转不切换宽窄样式**：常驻页面的桌面下拉面板与**返回顶部按钮**均为「定位 + transform + 过渡时长>0」模式，恰是 WebKit 旋转后 `clientWidth` 永久取旧值（[Bug 287042](https://wiki.webkit.org/show_bug.cgi?id=287042)）的触发条件——媒体查询随之失效、宽屏样式保持到刷新为止；下拉面板**入场动画移除 transform（改纯透明度淡入）**、返回顶部按钮**隐藏/显示改用 bottom 属性位移**（bottom: -4em ↔ 2em，彻底移除 transform 与 transform 过渡）；旋转导致的断点跨越跳过导航滑出/滑入动画（`screen.orientation` 类型变化判定），菜单面板残留的内联 transition 清理移出动画函数（旋转跳过动画时清理也照常执行）
- **iOS 灯箱切图辉光层闪帧**：Safari 对带 `filter` 的 `<img>` 就地换 src 有合成缺陷（强制重排等方案只能改变闪烁时机、无法根治）——辉光层改为**每张作品一层、新层解码后淡入旧层剪枝**（与背景层同层模型），彻底消除就地换源；**iOS 上整体跳过辉光层**（对齐参考站做法——其在苹果端同样不渲染辉光）：iOS Safari 对过滤图的换源/合成缺陷逐案修补成本高且不稳定，照片无光晕直接显示，其余平台保持四边辉光（检测覆盖 iPadOS 桌面 UA 伪装）；辉光同步**半分辨率栅格化**（盒 50%×50% 网格居中 + `blur(0.5em)` + 2× 放大——视觉等同原 1em，光栅化尖峰约降至 1/16；四边辉光几何经 2× 缩放映射与原布局一致；**scale(2) 并入 transform 内联**——独立 scale 属性与 transform 的合成顺序会把 transform 的位移也放大 2 倍，辉光滑出速度翻倍、与主图拖尾错位（harness 实测 192px vs 主图 96px，修正后逐帧恒差 30px 柔边溢出））；**滑动位移按像素对齐主图**（主图位移百分比按自身照片盒宽解析、竖构图时窄于单元——百分比补偿会导致辉光先于主图移出的拖尾残影）；**辉光淡入改为主图滑入完成后触发**（滑入途中淡入会在落点先于主图显现残影；reduced-motion 无滑入过渡、就绪即淡入）；**切换开始即复位主图揭示标志**（switching 要等滑出结束才置位、缓存命中的新辉光在滑出途中就绪时会穿过门控就地淡入——旧图移出时尾部叠出双影，复位后滑出期间辉光只登记就绪、绝不淡入）
- **灯箱背景毛玻璃淡入卡顿（旧版 Chromium）**：交叉融替期间四角压暗后恢复的过程 = 新层淡入阶段，其满屏 40px blur 的首次光栅化尖峰与淡入动画抢合成器导致掉帧——背景层改为**半分辨率栅格化 + 2× 放大**（半屏盒 + `blur(1.25em)` + `scale(2.2)`：滤镜输出像素 ¼、半径减半、尖峰整体约 1/16，观感与满分辨率等同，纹理内存 ¼）；源图**保持与网格缩略图同 URL（w_800）**——灯箱打开即缓存命中，背景不会因新请求等待而呈现黑色；**窄屏（≤1000px）灯箱主图改用 w_1280**——w_1920 的首次光栅化与背景淡入同窗争抢合成器是剩余尖峰，手机屏约 1080px 宽观感无差、成本约降 2.3×（桌面保持 w_1920）；背景层补 **`will-change: opacity` 钉住合成层**——旧版 Chromium GPU 内存压力下会降级图层、降级期间 opacity 过渡每帧重跑滤镜链（真机 A/B：参考站同样卡顿、未做此提示——本方案若生效则优于参考站；仍卡则换「穿过纯黑逐层淡入淡出」样式）
- **移除 Apple web-app meta 声明**（`apple-mobile-web-app-capable` 等四条）：独立模式由 manifest 接管，普通浏览无副作用（与参考站对齐；真机验证未解决旋转问题、仅排除此假设）
- **iPad Safari 旋转后布局不恢复（根因定位与修复）**：真机逐层诊断确认——**瀑布流卡片图片的内联像素宽度（JS 按当前视口布局写入）把页面最小内容宽度钉在旋转前的值，iOS shrink-to-fit 据此拒绝收缩布局视口**（实测竖屏视口钉在 1006px、媒体查询/档位全部按宽值评估，导航/灯箱/瀑布流整体不恢复；参考站无此机制故正常）——`masonry-container` 补 `overflow-x: hidden` 裁掉页面级横向溢出、打破「内容钉视口 ↔ 视口钉内容」的死循环，视口可收缩到目标宽度、媒体查询翻转、resize 触发重排恢复列数；瀑布流档位判定同步改为 **CSS 变量信号**（样式表媒体查询写入 `--layout-tier`，JS 经 `getComputedStyle` 读取——绕开曾被怀疑的 JS 侧评估陈旧问题；resize/查询 change/延迟重判保留为触发源）；视口 meta 重置兜底保留为双保险
- **窄屏抽屉展开态辉光顶部分割边界**：照片贴顶时辉光顶部 blur 溢出被图片区边缘硬裁（顶部内边距 1em 不足以容纳 1.5~2em 溢出，底部特意留了 2.5em、顶部未留）——展开态经 `:has(.is-open)` 将图片区顶部内边距补到 2.5em，随既有 padding 过渡平滑变化

## [0.15.0] — 2026-10-09

### Added
- **灯箱影调与色彩分析（摄影界标准口径）**：采用摄影教材标准术语与标准分析方法、无外部算法——「影調」区块：结论行 = **经典九调命名**（高調/中間調/低調 × 長調/中調/短調，如「低長調」——高/中/低調由亮度中位数 P50 相对中间灰 18% 灰 ≈ sRGB 118 的位置判定，中位数不受极端像素拉动；長/中/短調由**動態範圍**判定 = P5–P95 跨度换算为「档」，摄影界衡量动态范围的标准单位，P5/P95 去掉两端各 5% 极端像素）· 剪裁警告（≥2% 像素落于 0–5 → **陰影剪裁** / 250–255 → **高光剪裁**，与修图软件同口径）；**合并直方图**（R/G/B 三通道曲线 + 明度分布曲线（金色实线，与通道色区分）——**纯曲线无填充**（天然平滑无锯齿条纹，每通道 256 点固定结构可形变）+ 修图软件同款注释：陰影/中間調/高光三分区底色（分区界 = 中间灰 ±1 档曝光）+ P50 虚线标记 + 两端剪裁三角；原独立的 RGB 直方图区块并入影调区块、明度直方图不再单列）；**區域系統 11 级灰阶**（安塞尔·亚当斯 0–X，感知均匀色阶，括号标出照片 P1–P99 占據區域，标注行直接说明「曝光灰階（0 純黑 → X 純白）」）；**三区占比条**（陰影/中間調/高光三段堆叠 + 百分比文字）；数据行（動態範圍/亮度中位數）；每张图均带说明文字（「直方圖（虚線為亮度中位數）」/「曝光灰階（0 純黑 → X 純白）」标注行）；**切图时图表带连续形变动画**：直方图/飽和度/色相三张 SVG 图在切图时**旧图形与新图形之间线性插值**（rAF 驱动，时长与缓动取自 `--transition-chart` CSS 变量、与曝光灰階括号/占比条同源同节奏）——图形连续变形而非跳变，首绘直接呈现，快速连切时中断上一次过渡从当前中间帧继续变形；**P50 虚线标记与饱和度均值标记同样参与形变**（x 位置随过渡滑动到新位置）；新增**飽和度**区块（HSV 饱和度 0–100% 分布直方图 + 均值标记 + 低飽和/高飽和轴端点标注，定性低飽和/適中/高飽和）与**色相**区块（HSV 色相 0–360° 分布，每段填其色相本色、主色相段高亮，按饱和度加权——灰色无相不参与判定，主色相取 8 个标准色名并沿横向均布标注：紅/橙/黃/綠/青/藍/紫/品紅；**黑白照判定**：平均饱和度 <5% 视为无彩色——结论显示「黑白」、色相图以灰色柱呈现）；新增 `[params.lightbox].saturation` / `.hue` 开关、移除独立的 `histogram` 开关（直方图并入影调区块）；中屏（769–1000px）图表区改为双列网格（**影調/色卡 同行、飽和度/色相同行**——按高度相近配对，色卡更高时影調的直方图弹性补足、不留空缺，四格满铺）

### Changed
- **灯箱切图加载转圈**：新图未缓存时浏览器在 src 加载期间仍显示旧图——现隐藏图片并显示与瀑布流加载指示器同款的转圈，加载完成后再滑入淡入（首开未缓存同样转圈等待）；预加载图片保留引用（Map，按当前图左右邻居裁剪防内存累积）用于同步探测缓存状态，不产生重复请求；加载失败时转圈消失、元信息照常
- **灯箱背景毛玻璃切换对齐参考站灯箱**：灯箱底色改为**不透光纯黑** `rgb(var(--rgb-black))`（移动端高亮屏不再透视站内文字）；背景层改为**每张作品一层 `<img>`（动态创建）**，切换机制与参考站灯箱逐项对齐——旧层**立即**淡出 0.7s（不等新层就绪，加载慢时背景短暂为纯黑底、与参考站一致）、新层就绪后淡入 0.7s（`cubic-bezier(0.4, 0, 0.2, 1)`，即其 duration-700 同款），背景变化与图片切换同刻开始、贯穿整个切换过程；新层淡入完成后移除所有旧层（剪枝定时由淡入时长推导 + 50ms 余量）；新层加载失败时丢弃该层并让上一层淡回；层按 DOM 顺序叠放（新层在后、天然压在上层），回调只操作本层元素——无跨层状态可翻转，快速连切/关闭重开不会串层；**背景与辉光改用缩略图源（w_800）**、主图仍用全尺寸（w_1920）——与参考站一致（其 backdrop 与 blur 占位层均用 thumb），解码快、观感一致；主图后方新增**同框模糊副本辉光层**（参考其 blur 占位层：清晰图盖住内部、模糊溢出边缘形成柔和辉光轮廓，src 随主图同步、加载转圈期间隐藏）——**与主图同尺寸、随主图渲染大小等比变化**（盒恒为整个网格单元、内容经 object-fit: contain 与主图渲染矩形完全重合、不做放大，两侧与上下光晕由 blur 向外溢出提供）；**辉光内容就绪门控**（首开与切图同一条管线）：解码完成前保持隐藏、完成后随主图一起淡入——不先淡入空框、不先于主图独自淡入；图片区改为**单网格单元叠放**两图（同一轨道、同一套 contain 约束，实测矩形完全重合——绝对定位对替换元素的 inset 拉伸不生效、桌面端不对称留白会使定位中心与 flex 中心错位，均不可用），底部间距 2.5em（窄屏抽屉顶起时辉光的模糊过渡在到达裁剪边缘前自然衰减、不露分界线）；主图 `position: relative` 保证盖住辉光（辉光的 filter 层叠上下文会把静态主图压到下层）；滑动动画经 `slideStyle` 同时作用于主图与辉光（移动与淡入淡出同步），滑入阶段辉光只在最终位置淡入（不参与滑入移动，与主图同步到达）；全部过渡响应**减弱动态偏好**（reduced-motion 下直切）；替换原先的双层快速交叉淡入淡出
- **窄屏双列↔单列转换过渡动画**：跨 768px 边界（抽屉模式下信息区双列↔单列）时面板以轻量淡入滑动（0.4s、`panel-inner-layout-in`）柔化内部重排跳变，不扰动图片区；高度重测由既有 resize 处理器覆盖；`prefers-reduced-motion` 时关闭
- **宽屏灯箱信息面板内容垂直居中**：全部内容放得下时（JS 测量挂 `is-fit`）面板整体上下居中（含标题与分类胶囊）、详情区不滚动；放不下时标题/胶囊固定在顶部、仅数据区滚动（首末子块 auto 边距居中——放得下均分剩余空间、溢出归零贴顶）；滚动条维持原生细条方案（自定义下拉进度条在部分 Chromium 下滚动比例失真，已回退）；详情区子块 `flex-shrink: 0` 保持天然高度（否则内容被 flex 压缩进可视区、滚动失效）；切图**保持信息栏滚动位置**（内容高度变化时浏览器自动钳制，抽屉虚拟位置模型停在原位；箭头状态按当前 scrollTop 显式刷新）、跨断点回到顶部
- **灯箱窄屏模式断点上移至 1000px**：宽屏「左图右信息」布局下，图片区域随视口收窄持续变小（768px 时仅约 245px 宽）；「上图下信息」抽屉模式改为 ≤1000px 生效（与瀑布流宽屏档位 >1000px、卡片网格三列阈值 1001px 衔接），中屏档位（769–1000px）改用上图下信息布局，图片区域恒不小于半屏
- **灯箱中屏元信息双列布局**：中屏（769–1000px）抽屉模式下，地点/日期简行与 EXIF 分行列表改为两列网格（相邻两项同行：地点/日期、设备/镜头、焦距/光圈、快门/感光度；色卡入图表区双列网格作第四格、保持单列），两块网格统一 1fr 1fr，网格项 `min-width: 0` 关闭自动最小尺寸——任何内容都不再撑宽轨道，列宽恒等、逐行间距与竖线位置严格一致；列间竖分隔线居中（与宽屏灯箱面板左边线同宽同色 `var(--color-border)`），简行与 EXIF 之间的竖线**衔接成连续一段**（EXIF 线向上延伸 0.45em 补上自身外边距缺口）；图表区竖线挂在第二列各块左侧（每块一段），块间边距自然形成中断——EXIF 与影調/色卡之间、影調/色卡与飽和度/色相之间均有中断；简行图标盒宽/图标-标签间距与 EXIF 行统一（0.95em + 0.5em，所有宽度生效）；**容器级间距/线宽改用 rem 统一解析**——EXIF 自带 0.9em、meta 继承 1em，em 随各容器字号解析出 72px/80px 两种结果（第一行比其余行宽 8px、逐行错位的根源），rem 恒按根字号解析使两块恒等（4.5rem = 72px，无头浏览器实测行间隙 72px/72px、图标同 x、字号一致）；≤768px 与 >1000px 保持单列；抽屉 resize 重夹同步重测简行高度——跨 768px 双列断点时收起态高度跟随变化
- **灯箱 EXIF 区新增「鏡頭」行**：photo.toml 的 lens 字段（0.13.0 起已提取）接入灯箱展示，置于設備之后（EXIF 共 6 行，中屏两列恰好 3×2 满格）；信息缺失时以英文 N/A 表示（不沿用設備的删除线「—」占位，删除线在长型号旁视觉不佳）；展示值截断到光圈为止（f/x-x 之后的 VR、S、Di III VC VXD 等字母/系列后缀不显示，photo.toml 原始记录不动）；鏡頭行复用同心圆镜头图标、焦距行为斜体小写 f（镜头焦距标称符号）；svg.toml 移除废弃的 eye/settings 图标
- **灯箱色卡主色 7 → 6 且恒为 6 行**：k-means 提取上限由 7 减为 6（占比之和仍 ≈ 100%，中屏色卡单列入图表区网格）；**主色不足 6 个时拆分补足**——把占比最大的颜色拆成「原色 + 明度变体」（混合比例按轮次递进：40% 白 → 40% 黑 → 65% 白 → 65% 黑 → 20% 白，保证变体互不重复），两者各占一半、反复拆分直到满 6 个；纯色照片拆成 6 级明度阶梯；README 同步更新

### Fixed
- **灯箱简行 EXIF 组内联样式复活致中屏双列错位**：`setMeta` 的空值判断对拍摄参数简行写入内联 `display:''`，压过样式表「全局隐藏」规则——该简行实际一直可见；中屏双列下其超长 nowrap 内容（"66mm · f/6.3 · …"）把第一列轨道撑宽，地点/日期列整体右移、与 EXIF 行错位；拍摄参数简行现整体移除（模板/JS/样式/photo-card 的 data-exif 全清理），地点/日期与 EXIF 两列严格对齐
- **灯箱窄屏底部抽屉半屏上限与箭头交互修正**：面板总长（头部 + 详情区）恒为 50% 视口，移除「最小 +120px」兜底（标题多行时兜底会把抽屉开过画面中线、挤占图片区）；视口高度变化（手机地址栏伸缩等）时已展开的上限按新 50% 视口重夹并重测头部，固定 px 上限不再随窗口缩小继续挤占图片区；底部箭头改为点击只全开抽屉（不做滚动定位，能展开到哪里算哪里），箭头**仅在内容到达绝对底部时翻转**（修正此前「全开即翻转」与「点击到达最底部」承诺不符），翻转后点击回到顶部——内容以回滚动画随抽屉合拢（rAF 驱动 scrollTop，与 max-height 过渡同曲线同时长锁步；新输入中断即完成，虚拟位置不变量不破）；滚轮/拖动手势各路径同步箭头状态；切图后内容高度变化时由 `drawer.refresh()` 显式刷新箭头状态（内容变化可能不触发 scroll 事件）；箭头翻转态新增「返回頂部」无障碍标签（复用 `back_to_top` i18n 键）；宽屏 reset 同时归零展开程度，防止跨断点状态残留
- **窄屏筛选栏与上方横线间距对齐宽屏**：窄屏 `.masonry-container` 曾压缩为 `padding: 1em`，筛选栏与画廊标题分隔线的距离比宽屏少 1em；改为 `padding: 2em 1em 1em`——顶部对齐宽屏（2em），底部保持窄屏紧凑
- **足迹地图点击光点不再自动滚动**：窄屏下点击光点原会自动滚入下方预览面板，把地图顶出视口、页面跳位；移除 `scrollIntoView`——点击后页面保持在原位（光点高亮即反馈），由用户自行滚动查看面板

## [0.14.0] — 2026-10-07

### Added
- **分类/系列卡片网格换行 FLIP 动画**：新增 `cards-flip.js`——断点切换（769/1001px）列数变化时，卡片以与瀑布流换行同款的过渡动画（`transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)`）滑至新位置；列数档位由 JS 驱动带 20px 滞回（边界不抖动），受控 FLIP 同任务量测（基准不过期），SPA 换页自动清理旧观察器，`prefers-reduced-motion` 时跳过
- **hugo.toml 新增两个可配置项**：`carouselInterval`（首页轮播自动播放间隔毫秒，经 `#home-carousel` 的 `data-autoplay-ms` 传入；0 禁用自动播放、其余最小 1200——与淡入淡出时长一致；进度条时长经 CSS 变量同步）与 `pageSize`（瀑布流每批加载作品数量，全部作品页的加载触发条件与 `data-page-size`、足迹单页同源；无触发器页面一次性全部揭示）
- **系列/分类详情页底部联动入口**：页面最下端新增「其他系列 / 其他分類」卡片区块（复用 `series-cards.html` / `categories-cards.html` 与目录页同款卡片样式，排除当前系列/分类、经 SPA 跳转，滚动进入视口交错渐入复用 `revealCategoryCards`；新增 `other_series` / `other_categories` i18n 键，样式类统一为 `page-others`）；typography 新增 `sizeH2` 档位（`[params.typography].sizeH2` = 2em → `--size-h2`），该区块 H2 标题使用新档位
- **系列页主题氛围背景**：三个系列详情页新增 `theme` front matter（`falling-leaves` / `firecracker` / `dust`，加法字段无迁移），`series/single.html` 据此给页面 section 追加 `series-themed` 类与 `data-ambient` 键并挂载氛围 canvas；新增 `series-ambient.js`（canvas 背景粒子铺满视口——白桦落叶飘摆 / 鞭炮爆裂碎屑（随机点位爆裂，闪光 + 红纸屑四溅坠落）+ 火星升腾 / 空气中悬浮的尘土（全视口缓慢漂移、微微沉浮、明暗闪烁，土黄褐 `--rgb-particle`），单 rAF 循环 + 离屏 sprite 预渲染、DPR 上限 2；`prefers-reduced-motion` 跳过粒子（CSS 兜底隐藏 canvas）；页面切后台停帧；SPA 换页先销毁旧状态再初始化）；新增 `_series-ambient.scss` 各主题声明 `--rgb-particle` 粒子配色（秋金 / 鞭炮红 / 土黄褐，仅由 JS 读取，页面强调色保持站点默认 teal 不变）；氛围层全程 `pointer-events: none`、垫于内容之下（`--z-ambient`），不拦截点击、不遮挡灯箱

### Changed
- **足迹页改版为分栏联动**：桌面端（≥769px，与汉堡断点一致）地图左栏 + 右侧**地点预览面板**（分类卡片同款：3:2 封面满铺出血 + 信息块，展示最新一张横构图作品、整块链接进地点详情页；初始为操作提示卡片——同尺寸骨架 + 居中图标与文案）；地图框高度随卡片尺寸自适应（投影按等高框重算，宽高比漂移 >1% 或跨断点时**增量重投影**——viewBox + 组仿射变换 + 光点重定位，不重建 DOM、不重投影陆地路径，拖动窗口无卡顿）；跨断点布局切换带与瀑布流同款的 FLIP 动画；移除英文眉题与说明文字，图例跨栏铺满；时间线整体移除（`timeline-anim.js`、相关 i18n 与 SCSS 一并清理），新增 `footprint_preview_more` / `footprint_preview_hint` i18n
- **全站最小边距统一为 1em**：`.container` / 导航栏 / 页脚 / 瀑布流 / 系列正文 / 关于页 / 足迹布局的横向留白由 2em 统一为 1em（与窄屏一致）；分类/系列卡片网格间距 2em → 1em；hugo.toml 移除孤儿的 `imageSizes.timeline`
- **灯箱元信息与图片同步淡入**：原先仅标题与地点日期简行随图片加载淡入，其余元信息先于图片出现；改为打开时全部元信息隐藏、图片加载完成后统一随照片淡入（`revealSynced` 元素组 + 各块补 `transition: opacity`）；图片加载失败时元信息照常显示（新增 `error` 处理）
- **代码评审重构**：prefers-reduced-motion 记忆化查询与 FLIP 过渡常量收敛到新增 `utils.js`（masonry/carousel/mobile-nav/gallery-filter/series-ambient/cards-flip 共用）；系列封面枚举提取为 `series-covers.html` partial（首页/系列合集/系列详情三处共用，支持排除当前系列）；页底联动区块提取为 `page-others.html`（系列/分类详情页共用）；新增 `%section-heading` 占位符统一区块标题字体栈、`--z-ambient` 层级 token；系列氛围 canvas 移至 section 直接子级；氛围引擎清理死字段（layer/visible）并加固 measure 生命周期（init 令牌防陈旧回调、重试预算按次归零）；`theme` 键未注册时构建期 warnf 警告

### Fixed
- **窄屏「其他系列/分類」标题与分隔线无间隙**：`_responsive.scss` 窄屏 `.container { padding: 0 1em }` 简写把 `page-others` / `section-list-grid` 的纵向留白一并清零；改为仅收敛横向留白（纵向 padding 由组件自身声明）
- **无限滚动触发位置**：页底新增「其他系列/分類」卡片区后，加载判定仍以整个文档底部为基准——用户必须滚过卡片区才触发加载；改为以 `#load-more-trigger` 触发器位置为界（触发器越过视口底部边缘 40px 后加载），滚过瀑布流底部即加载、无需越过页底卡片区
- **系列氛围粒子窗口缩放不清屏重生**：尺寸变化（含高度）时既有粒子坐标等比缩放（时间轴/相位/运动状态全部保留）、尘土数量多退少补；调整后备存储时旧画面快照（可复用）像素级贴回、缩放期间不停帧、变换每次同步——动画连续无跳变无频闪（此前按宽度重建会让粒子瞬间清空重生，且画布清空+停帧造成拖动窗口频闪）

## [0.13.0] — 2026-10-07

### Changed
- **照片设备信息**：photo.toml 新增 `camera`/`lens` 字段（预处理脚本 exif_utils 提取 Make/Model 与 LensModel、FIELDS 持久化，`backfill_camera_lens.py` 从 original_photos 批量回填历史条目；镜头仅记录在 toml、不在灯箱展示）；灯箱 EXIF 区新增「設備」行（置于焦距之前）——**信息缺失时以删除线占位「—」展示**（`is-missing` 样式），其余 EXIF 项仍按空值隐藏
- **i18n 清理与导航模块化**：删除 9 个已无引用的 i18n 键（home/about/footprint——菜单名已由配置/内容标题驱动；portfolio_title/series_collection——页面标题已由内容 front matter 驱动；theme_toggle——主题切换已移除；all_photos——被 filter_all 取代；hint/debug_info_list——调试 partial 已移除）；下拉菜单逻辑从 `mobile-nav.js` 提取为 `nav-dropdown.js`（手风琴、hover-ready 门控、resetSubMenus 导出），mobile-nav 只保留面板开合与跨断点动画
- **导航栏「作品」下拉菜单**：悬停/键盘聚焦展开三个入口——作品分類（/categories/）、系列合集（/series/）、全部作品（/gallery/），配置走 `[menu.main]` 的 `identifier`/`parent` 父子结构；桌面端悬浮下拉面板（一级图标仅窄屏显示、二级图标与一级不重复；子导航文字左缘与总导航对齐；点击子项后 blur 移出焦点、鼠标移出即收起；`hover-ready` 门控防触屏粘性 :hover 跨断点误展开）；窄屏为手风琴（点击父项展开/收起，grid-template-rows 0fr↔1fr 过渡动画，收起菜单时重置展开态）；选中态窄屏为行最右小圆点（父项仅子页面当前时显示）；菜单高亮按 URL 前缀匹配（IsMenuCurrent/HasMenuCurrent 在该菜单结构下不生效，已弃用），SPA 切换后由 updateActiveNav 同步（含 .nav-parent 清除）
- **分类目录页与 URL 层级调整**：新增 `/categories/` 目录页（与首页分类区块同款卡片），分类页统一移入该目录下（`/categories/<key>/`）；hugo.toml 清空内置 `[taxonomies]`（否则 `content/categories/` 会被识别为「categories 分类法」而非普通 Section，子目录变 term 页）；分类卡片渲染提取为 `categories-cards.html` partial（首页与目录页共用，封面策略逻辑单处实现）；photo-card 的分类反查同步改为 `/categories/<key>` 路径
- **系列合集页改为目录卡片**：与首页系列区块同款卡片样式（封面图 + 系列名 + 总张数，点击进系列详情页），替换原瀑布流——系列卡片网格提取为 `series-cards.html` partial（首页与合集页共用，统计逻辑单处实现）
- **灯箱直方图曲线平滑**：桶间线性细分（每桶 4 段）——列式填色的阶梯边缘缩至肉眼不可辨，曲线呈现平滑形态（数据统计与配色不变）
- **首页分类卡片封面策略可配置**：hugo.toml 新增 `[params].categoryCover`，两种模式互斥——`latest-landscape`（默认）：**忽略自定义封面**，取最新一张横构图作品为封面（按宽≥高判定，仅统计有宽高数据的作品）；`custom`：仅自定义封面、无则卡片不带图
- **移除瀑布流右上角系列图标**：灯箱中已有系列胶囊入口，作品卡片不再渲染 `.series-badge` 图标链接（相关 SCSS、`view_series` i18n、photo-card 的 `asIndividual` 参数一并清理）
- **灯箱标题下方新增分类/系列胶囊行**：展示作品所属**分类**与**系列**（如有，胶囊样式，复用 `%pill` 占位符），点击跳转对应页面并关闭灯箱；photo-card 新增 `data-category-url` / `data-series` / `data-series-url` 属性供灯箱读取
- **全部作品页计数随筛选滚动动画**：头部「共 N 張作品」的数字随筛选结果更新，切换筛选时旧值**平滑滚动**到新值（easeOutCubic 450ms，数字包在 `#photo-count-num` 中）
- **全站术语统一**：用户可见文案与代码注释中的「組照」→「系列」、「照片」→「作品」（系列合集页标题、作品计数、筛选、灯箱、足迹地图、订阅源等全部文案与注释同步；数据标识符如 `series` 字段、`photo.toml` 文件名不变）
- **首页新增「分類」「系列」两个区块标题**（H1 字号），分类下方新增**系列区块**——系列封面以**与分类一致的卡片**展示（封面图 + 系列名称 + 该系列总张数，`series` + `is_cover` 照片，点击进系列详情页）；系列 URL 反查提取为 `series-url.html` partial（photo-card 系列徽章与首页系列卡片共用，唯一实现）

### Fixed
- **足迹时间线只展示系列封面/单图**：列表页聚合时用 `or (not .series) .is_cover` 过滤——一个地点的作品全部属于系列时，卡片画廊只剩 1 张封面、与计数不符；改为**画廊展示全部作品（含系列内页）**，与全部作品页/分类页/足迹单页的全站拆分一致，顺带清除了列表页已无引用的 `$displayPhotos` 变量
- **SPA 无法返回首页**：popstate 恢复内容只在 `e.state.url` 存在时执行——首次加载的首页条目没有推入过状态（state 为 null），从任何页面点浏览器返回都因状态为空被跳过、页面原地不动；改为**state 为空时按当前地址恢复**（popstate 触发时 location 已指向目标页）
- **手机浏览器直方图白色区域显示为蓝色**：`mix-blend-mode: plus-lighter` 在旧版 iOS Safari/部分安卓 webview 的 SVG 元素上不支持，混合模式被忽略后退化为普通半透明叠加——最后绘制的蓝色通道把重叠区（本应黄/白）盖成蓝色；改为**纯填色分段渲染**：按列把三通道高度排序拆成三段（单通道/双通道叠加/三通道叠加），每段直接填「底色 + 0.55×通道色之和」的不透明色（与 canvas `lighter` 数学等价）——不依赖混合模式，所有浏览器渲染一致

## [0.12.0] — 2026-10-06

### Added
- **摄影作品订阅源（RSS 2.0，`/index.xml`）**：照片数据（`data/photo.toml`）按**拍摄日期分组**生成订阅条目——标题告知当日发布张数（「新發布 N 張作品（日期）」），正文以**纯文字**列出每张作品的**作品名 / 拍摄地点 / 拍摄日期**（不放图片），条目链接指向对应年份筛选的全部作品页；只输出最近 `feedCount` 组（hugo.toml `[params].feedCount`，默认 20）；`head` 增加 RSS 自动发现链接

### Changed
- **灯箱左右分栏与丰富元信息**：
  - **桌面端**：图片居左、元信息面板居右（22em 独立滚动，标题固定、详情区内部滚动；图片区左侧留出箭头列与右侧对称，关闭栏绝对定位使图片整屏垂直居中；左右箭头与叉号同尺寸圆形、同列对齐）
  - **元信息扩充**：標題/地點/日期简行（带标签与图标）、EXIF 分行（焦距/光圈/快門/感光度各带图标，单位后置）、**Camera Raw 风格直方图**（前端 SVG 矢量渲染：w_200 采样 → RGB 256 桶 + 窗口 5 平滑 + 对数纵轴 + 加法混合（mix-blend-mode: plus-lighter），重叠处自然呈黄/青/品/白；高 DPI/放大/窄屏下始终清晰）、**色卡**（7 主色：16 级量化 + 贪心种子 + k-means 细化聚类，全部像素计入占比之和 ≈100%；每行色块 + hex 大写 + `H·S·L` 两行 + 占比——≥1% 取整数、<1% 显示「<1%」）、**背後的故事**（复用 `description` 字段）
  - **窄屏底部抽屉**：收起态显示標題+地點+日期；滚轮（灯箱任意区域）/ 长按拖动（虚拟位置统一滚动模型，防原生图片拖拽与 pointercancel 接管）/ 底部箭头三种交互渐进展开；全开后内容才可滚动；**下拉到底图片区域恰为页面一半**（头部高度每次打开重测、测量前禁用过渡）；断点切换带面板/图片区过渡动画；跨断点自动清理内联样式恢复桌面布局
  - **优雅降级**：OSS 未配置 CORS 时直方图/色卡探测失败自动隐藏，配置规则后自动生效
- **灯箱代码模块化**：抽屉交互抽出 `lightbox-drawer.js`（`initPanelDrawer`），直方图/色卡统计抽出 `lightbox-analysis.js`（`initPhotoAnalysis`，结果按 src 缓存），主文件只保留打开/切换/关闭流程
- **组照详情页叙事式改版**：瀑布流改为**叙事长文**——所有宽度下均为单列（**文字在上、照片全宽在下**，md 正文只写文字），照片以**与全部作品页完全一致的瀑布流**排布（复用 masonry 引擎与 photo-card partial，两端对齐行、行内等高，档位按网格宽度自动推导、无每行张数限制，asIndividual 无组照徽章）；照片顺序由 md front matter 的 `photos` 列表（文件名数组）决定，未列出的照片不显示；照片点击开灯箱（`lightbox.js` 收集器通用化为 `closest('[data-title]')`）；新 `_series.scss`；无分页
- **组照全站拆分展示**：**所有照片网格（全部作品/各分类页/足迹单页）一律展示组照全部照片**（封面 + 内页，不再只显示封面）；**组照所有照片（封面+内页）右上角均显示组照图标链接**（纯图标、取消数量显示，title 提示系列名）——点击图标跳组照详情页、点击图片本身一律开灯箱；灯箱标题统一显示照片自身名称；原「拆分模式」机制整体移除——`data-hidden-selector`、`series-split` 网格状态类、`isSeriesSplit` 导出、`data-series-inner` 标记及 gallery-filter/lightbox/page-transition/masonry 中的相关分支全部删除，筛选谓词恢复为四条件 AND；`$gridPhotos = $realPhotos` 全站统一，`$displayPhotos`（仅封面）仅保留给画廊筛选选项推导；组照合集页（series/list）保持封面墙作为系列入口
- **orientation 字段废弃**：构图方向不再存库——一律由模板从 `width`/`height` 推导（宽 ≥ 高含相等 = landscape），photo.toml 中 86 条 orientation 行已剥离；`tools/backfill/backfill-dimensions.py` 改名 `backfill-dimensions.mjs`，只负责宽高兜底补全并剥离废弃字段；预处理脚本 `FIELDS` 移除 orientation
- **灯箱关闭按钮与面板留白优化**：叉号改为**全宽度悬浮**、不再占独立一行（移动端原顶部 4em 关闭栏一并取消——图片区在所有宽度下于整屏高度内垂直居中）；元信息面板**上下留白对称**（桌面端顶部不再为叉号预留 4.5em——改为上下各 2em，窄屏改为上下各 0.8em）；桌面端**左右留白对齐**——图片区左侧留白与面板内容右侧留白同为 5.5em（原左侧 4.25em 比右侧少 1.25em，视觉上右边偏空）
- **灯箱信息区块配置化**：hugo.toml 新增 `[params.lightbox]`（meta 地点日期简行 / exif 分行 / histogram 直方图 / palette 色卡 / story 背后故事，缺省全开）——关闭的区块不渲染，JS 全程空值安全，直方图与色卡都关闭时跳过探测下载（不发请求）

### Fixed
- **足迹地图光点动画在手机上不播放**：两个原因——①地图在进入视口前（600px 预加载余量）完成构建，交错弹入提前播完，用户滚到地图时只见静止光点（手机滚动慢尤其明显）；②系统开启「减弱动态效果」时按 `prefers-reduced-motion` 降级为直接静态显示。修复：**光点改为地图真正进入视口时才点亮**（构建与播放分离），并**移除地图动画的 reduced-motion 降级**——弹入与呼吸脉冲在所有设备上始终播放
- **窄屏灯箱拖拽范围与滚轮一致（含触摸）**：详情区（元信息面板）原被整体排除在拖拽手势外——鼠标/触摸在信息区拖拽无法收回抽屉；改为**所有指针类型在灯箱任意区域（含详情区）拖拽都走统一虚拟位置模型**（下滑把抽屉收回顶部、上滑展开并滚动内容），与滚轮行为完全一致；详情区移除 `touch-action: pan-y`（根元素 `touch-action: none` 已覆盖，内容滚动由抽屉模型接管，不依赖原生滚动）；**修复信息区拖拽在完全展开瞬间被打断**——详情区溢出改为始终 `hidden`（滚动完全由手势/滚轮模型程序化驱动，全开时滚动条不再弹出抢走指针），面板窄屏禁止文字选择（拖拽越过文字区不再触发浏览器选择接管）
- **懒加载图片补显式尺寸（CLS 审计）**：瀑布流照片卡 `<img>` 增加真实 `width`/`height` 属性——**常规流程由预处理脚本在上传照片时生成宽高**（新照片随 EXIF 提取记录像素尺寸、历史条目从 output_photos 回填），`tools/backfill/backfill-dimensions.py` 仅作兜底；构图方向由模板从宽高推导（脚本只生成 raw 宽高、不做判定）；首页分类封面与足迹时间线缩略图的 img 补 `aspect-ratio`（与容器一致）
- **竖构图照片慢网下先显示横构图方块再跳变**：`measureRatios` 优先读取 `width`/`height` 属性立即给出精确比例——不再等图片加载完成（原 800ms 超时按兜底比例 1.5 先排布、加载后再校正的路径仅保留给无属性的照片），竖构图揭示即正确形状

## [0.11.0] — 2026-10-01

### Added
- **首页轮播大字下方新增两个胶囊按钮**：查看全部作品（→ `/gallery/`）、關於我（→ `/about/`），站内链接走 SPA 切换；胶囊为毛玻璃半透明样式（白描边 + 黑底模糊，hover 轮廓变白），overlay 保持 `pointer-events:none`、按钮组单独恢复点击
- **全部作品页新增「作品範圍」筛选维度**：位于拍攝年份上方，四个互斥胶囊——全部 / 精選（featured 照片）/ 橫構圖 / 豎構圖，与其他维度 AND 组合；URL 参数 `?s=featured|landscape|portrait`（直达链接与后退自动恢复，带参直达跳过首屏闪现）；构图判定：水平长度 ≥ 竖直长度（含相等）为橫構圖
- **范围筛选激活时组照拆分单独展示**：作品範圍筛选非「全部」时，组照内页（`data-series-inner`）参与匹配与展示——组照可能同时含横/竖构图与单独精選的照片；默认视图（范围=全部）仍只显示封面，内页由网格 `data-hidden-selector` 排除在分页队列外，按需纳入；拆分模式下封面按普通照片对待——右上角组照徽章隐藏、点击封面改开灯箱（网格 `series-split` 状态类：SPA 拦截放行该链接、灯箱接管点击）、灯箱标题显示照片自身名称而非组照名
- **photo.toml 新增 orientation 字段与回填管线**：`tools/backfill/backfill-dimensions.py`（Node 零依赖，可重复运行）通过 OSS 图片信息接口（`x-oss-process=image/info`，无需下载图片本体）批量回填全部照片的 orientation——构图判定统一在此脚本完成，新照片缺失时重跑即可；预处理脚本仅将 `orientation` 纳入持久化字段清单（不做二次判定）

### Changed
- **地点页数据驱动化（不再需要地点 md 文件）**：新增拍摄地点只需在 `data/locations.toml` 加一条（name/slug/lat/lng），`content/footprint/_content.gotmpl`（Hugo content adapter）在构建期自动生成 `/footprint/<slug>/` 地点页，删除 11 个手工维护的地点 md 文件；`location-registry.html` 改为纯 toml 驱动（slug/URL/坐标单一数据源），时间线卡片、地图光点、画廊筛选的 URL 与 slug 均不变
- **移除独立精選页**：删除 `content/featured/` 与 `/featured/` 页面——精選照片已并入全部作品页的「作品範圍 → 精選」筛选，首页轮播本就由 featured 数据驱动；`_default/list.html` 的精選专属分支（真实集合 / 显示集合 / `asIndividual` 传参）一并清理，`photo-card.html` 的 `asIndividual` 参数保留（组照详情页仍在使用）
- **SCSS 全面整理**：尺寸统一 em 化（时间线容器、胶囊圆角、模糊滤镜等，媒体查询断点保留 px 惯例）；新增共享占位符 `%pill`（筛选/轮播/地图降级三处胶囊共用）与 `%reveal-entry`（masonry-item/category-card 入场动画共用）；z-index 收敛为语义变量体系（`--z-header/--z-lightbox/...`，9 处引用）；主题切换过渡统一为 `--transition-color/bg/border/opacity` 变量（约 30 处字面量替换）；组件内媒体查询统一 min-width 移动优先（分类网格、灯箱元信息反转方向，行为不变），全局窄屏覆盖收敛 `_responsive.scss`（main.scss 注释记录约定）；移除重复的 `.lightbox-content` 定义、孤儿注释与行尾空白
- **CI Hugo 版本升级**：GitHub Actions 构建（`.github/workflows/build.yml`）的 Hugo 版本 0.148.2 → 0.164.0，与本地开发环境一致

### Fixed
- **画廊筛选与灯箱健壮性修复**（代码审查）：带筛选参数但无按钮可匹配（维度已关闭/值过期/空值）时网格不再空白——恢复流程兜底执行 apply 并同步清理过期参数；灯箱箭头集合排除被筛选隐藏的照片；箭头切换先重建列表再取模（SPA 换页后不错位）；拆分模式判定收敛为 `isSeriesSplit` 单一导出（lightbox/page-transition 复用）；组照内页排除谓词复用网格 `data-hidden-selector`（与初始分页队列同源）；筛选参数字母表由 `PARAM_KEYS` 单一来源（main.js skipReveal 正则自动跟随）；infinite-scroll 拆线逻辑抽取共用
- **数据与构建健壮性**：`_content.gotmpl` 构建期校验 slug 必填且唯一；地点注册表消费点 nil 安全（photo.toml 地点未登记时回退 urlize 而非构建报错）；photo.toml 缺 orientation 时构建期 warnf 提醒补跑回填脚本；baseof 预隐藏脚本同步感知 `data-hidden-selector`（首屏不再闪现组照内页空框）；`backfill-dimensions.py` 增加请求超时、全失败非零退出、临时文件原子写入、缩进键兼容

## [0.10.3] — 2026-09-29

### Changed
- **Hugo 0.164 兼容性清理（消除全部弃用警告）**：`hugo.toml` 的 `languageCode` 改 `locale`；`baseof.html` 的 `.Site.LanguageCode` 改 `.Site.Language.Locale`；全站数据访问统一 `hugo.Data`（替换 `.Site.Data`、`$site.Data`、`site.Data` 三种写法，含 photo-card/photo-sorted/location-registry 等 partial）；`head.html` 移除显式 `transpiler = "libsass"` 声明改用 Hugo 默认转译器（显式声明在 0.153+ 触发弃用警告，dartsass 需另行安装 Dart Sass，本机未装）

### Fixed
- **导航文字滑出位置错乱**：宽→窄切换时导航文字先闪现到汉堡左侧、再向右移动消失——滑出状态的锚点（贴汉堡左侧）与宽屏原位相差约 2.5em，类挂上瞬间文字先跳到锚点；且滑出状态未重置面板规则的 `left: 0`，绝对定位下 left/right 冲突时（LTR）right 被忽略、导航以汉堡左缘为起点向右延伸。改为：显式 `left: auto` 恢复 right 锚定，锚点回退到宽屏原位（`--nav-desktop-offset: 1em` = 桌面/窄屏 `header-inner` 内边距差），文字从原位置向右滑出 2em（`--nav-slide-dist`）并淡出；汉堡按钮入场动画由「从右侧滑入」改为原地淡入，消除图标右侧的移动残影
- **单张照片筛选后载入状态卡住**：筛选到少量照片（如仅 1 张的年份）后，网格重启清空了待加载队列，但 `initInfiniteScroll` 的幂等早退直接返回，触发器停留在「载入中」状态——早退分支现在同步检查待加载队列，为空时立即标记「已展示全部照片」并移除滚动监听
- **带筛选参数刷新页面照片闪现**：刷新带 `?y=` 等筛选参数的 URL 时，先揭示全量首屏照片、随后被筛选恢复流程隐藏再重新揭示，出现「显示→消失→再显示」跳变——带筛选参数且页面有筛选栏时跳过首屏全量揭示，交由筛选恢复流程直接揭示筛选结果
- **筛选重置后照片顺序错乱**：按年份等维度筛选后再点「全部」，照片沿用筛选后的 DOM 顺序而非完整时间顺序——历次筛选的拍平行容器操作会把行内照片插到游离照片之前，打乱全局文档序；改为首次初始化时记录照片原始顺序（Map 缓存），每次应用筛选（含重置为全部）按原始时间序排序后再重启网格

## [0.10.2] — 2026-09-14

### Added
- **首页轮播图数量可配置**：`hugo.toml` 新增 `carouselCount` 参数控制首页轮播展示的精选图数量，取值自动钳制在 1–12 张（默认 12 张，超界按边界值处理）

### Changed
- **瀑布流跨档位 FLIP 动画**：窗口跨行数档位断点（500/768/1000，带滞回）重新分行时，照片以 FLIP 动画平滑移动到新位置（0.35s，缓动与足迹时间线列数切换一致），拖拽跨档不再瞬间跳变；档位内冻结行成员的比例缩放仍实时无动画；动画前清除上一轮残留 transform 保证 First 测量干净，`prefers-reduced-motion` 时跳过
- **筛选栏标签样式**：全部作品页筛选栏的维度标签（拍攝年份等）字号 0.65em → 1em，去除 0.25em 字间距
- **足迹地图标题精简**：移除中文标题「拍攝足跡 · 世界地圖」，英文眉题 FOOTPRINT MAP 字号加大（`--size-small` → `--size-h3`）作为区块主标题，`aria-labelledby` 改指向眉题，删除不再使用的 `footprint_map_title` i18n 键
- **足迹地图圆角统一**：地图框 `.footprint-map` 圆角 0.25em → 0.75em，与时间线内容卡片圆角一致
- **窄屏轮播指示器改为小圆点**：窄屏（<768px）不再隐藏指示器——横条进度条改为小号圆点竖排（正在播放的圆点变为绿色并以弹簧曲线弹入放大，其余为半透明白色圆点），当前图片标题仍显示（标题宽度上限收窄适配小屏），切换时标题以 0.6s 渐变缓慢展开/收起；指示器底部高度宽窄屏统一固定为 5rem；跨断点（768px）切换时圆点与横条以 0.35s 平滑变形互转（宽/高/圆角/行距/位置/内边距同步过渡）；窄屏指示器字号缩小、行间距收紧，圆点加横向内边距扩大点按区域、文字与圆点间距加大；窄屏无 hover 交互，未播放项悬停显示标题与进度填充动画仍仅桌面端生效，窄屏自动播放照常由 JS 定时器驱动
- **首页轮播标题窄屏缩小**：hero 标题与副标题窄屏（<768px）字号稍小（标题 3.2em→2.6em，副标题 1.35em→1.1em），跨断点切换时字号以 0.35s 平滑过渡
- **导航跨断点切换动画**：宽窄屏跨过 768px 断点时水平滑动切换——进入窄屏：菜单文字临时回到导航栏内向右滑出淡出「转换」为汉堡按钮（从右侧滑入淡入）；进入宽屏：汉堡消失、菜单文字从右侧向左滑回原位；三段动画时长统一 0.6s，与首页进度条标题切换速度一致；滑出期间导航以绝对定位脱离文档流（锚定 `.header-actions`、贴汉堡左侧）并强制单行，不挤压站名、不换行；由 JS 监听媒体查询变化在断点跨越瞬间驱动（页面加载不触发），`prefers-reduced-motion` 时跳过动画

### Fixed
- **足迹地图标题宽窄屏字号不一致**：`.footprint-map-title` 引用了去冗余清理中已删除的 `--size-h2` 变量，宽屏下声明失效、字号回退为继承的正文 16px，而窄屏另有 1.5em 硬编码覆盖，导致两侧字号差异——改为统一使用 `var(--size-h3)`（1.5em）并移除窄屏覆盖，宽窄屏字号一致
- **窄屏菜单开合背景颜色堆叠**：顶部透明时打开汉堡菜单，导航栏主体与下拉面板各自渐变背景，面板上滑过程中顶部压在导航栏下方，交界处两片半透明背景叠加产生更深色带、填充过程断裂——改为面板从视口顶部（`top: 0`）开始，背景延伸覆盖整条导航栏并以负 `z-index` 垫在站名等导航栏内容之下（内容下移避开，`padding-top` 6.5em），`menu-open` 不再渐变导航栏背景、隐藏底边线（含滚动态），开合时整块背景由面板单一元素统一渐变，站名不被遮挡、交界处无缝无堆叠
- **窄屏 SPA 返回首页后导航栏不透明**：移动端打开汉堡菜单后点击首页链接，SPA 切换页面时只移除了菜单面板的 `active` 状态，未清理 `.site-header` 上的 `menu-open` 类，导致返回首页后导航栏保持不透明背景；现在切换页面时同步移除 `menu-open`

## [0.10.1] — 2026-09-13

### Changed
- **图片 OSS 多尺寸 + WebP 优化**：扩展 `img-url.html` 支持阿里云 OSS 图片处理参数，按场景输出不同尺寸与格式的图片
  - 瀑布流照片卡片：输出 `w_800` 缩略图与 `w_1920` 灯箱大图，分别通过 `data-src` 与 `data-full-src` 加载
  - 首页轮播图：`w_1920` WebP 占满视口
  - 首页分类卡片封面：`w_1000` WebP
  - 足迹时间线缩略图：`500×500` 居中裁剪 WebP
  - OG / Twitter Card：`1200×630` 居中裁剪 WebP
  - 灯箱读取 `data-full-src` 展示大图，并在打开时预加载相邻两张大图
  - 所有尺寸与质量均可在 `hugo.toml` 的 `[params.imageSizes]` 中配置
- **首页轮播指示器改为右下角进度条**：轮播图右下角垂直排列；每个指示项由图片标题 + 水平进度条组成，非当前项只显示短灰色条，当前项显示标题并播放绿色进度填充；进度条动画仅作为视觉反馈，自动播放改由 JS `setInterval` 驱动，因此进度条在窄屏隐藏后轮播仍能正常自动切换；点击非当前进度条跳转对应图片并继续轮播，点击当前进度条不重置、不暂停；鼠标事件均不暂停轮播；悬停非当前项时显示该照片标题（透明度更低、颜色更暗，与当前播放项区分），当前项 hover 保持原样式不变；轮播图图片改为 `loading="eager"`，首屏第一张幻灯片在 HTML 中默认带 `active` 类，JS 初始化延迟一帧强制启动动画，修复首屏第一张图黑屏/无法自启动的问题；移除点击轮播图跳转到 `/featured/` 的链接；轮播图底部新增向下滚动箭头（SVG 存于 `data/svg.toml`），点击使用自定义 ease-out 曲线平滑滚动到轮播图底部刚好被导航栏遮挡的位置（起始较快、接近目标时减速），箭头无背景、带抛物线式上下微动动画（下落整体加速，但触底前轻微减速；75% 时间下落 0.5em，底部瞬间反弹后快速回升，到顶部前轻微加速），所有屏幕尺寸可见；进度条指示器仅在桌面端（≥768px）显示；轮播图幻灯片切换过渡从 0.8s 延长至 1.2s，进度条走满时间从 4s 延长至 5s

### Fixed
- **超窄屏（≤500px）行布局失效**：去冗余重构时 `getTargetRowHeight` 丢失档位 0 特例（基准张数 N 应映射为 1），档位 0 被按每行 2 张排布、末行照片高度被压至正常的一半——恢复「档位 0 = 单张 3:2 占满整行」后，横构图独占一行、竖构图与相邻横构图同行、末行高度正常

## [0.10.0] — 2026-09-13

### Added
- **足跡世界地圖**：`/footprint/` 时间线顶部新增 SVG 世界地图（自绘等距圆柱投影，零外部库/瓦片；世界陆地几何为一次性生成的简化静态 JSON，同源 fetch 并记忆化已解析数据——SPA 返回重进本页照常渲染，失败降级为网格+光点且下次重试）——按省份/国家聚合金色光点（大小随照片数），悬停/键盘聚焦弹层显示地名、照片数与年份跨度，点击光点跳转对应足跡详情页（SPA 无缝切换）；视图自动适配到全部拍摄地点（fit-to-bounds + 纵横比锁定）；带边框圆角的长方形地图框架（内容裁剪到视图内不外溢），区块宽度与导航栏一致；IntersectionObserver 懒加载（rootMargin 600px）；交错弹入动画与多照片首点呼吸脉冲环；`prefers-reduced-motion` 完整降级；明暗主题全变量适配；坐标数据新增 `data/locations.toml`（无坐标地点自动跳过）
- **全部作品筛选**：`/gallery/` 全部作品页新增筛选栏——拍攝年份 / 拍攝地點 / 作品類型三组胶囊按钮（参考站同款：行首文字标签 + 全部按钮 + 横向滚动胶囊、右侧渐隐遮罩、选中高亮，可组合，默认全部），选项从当前页照片推导（年份降序、地点/类别按照片数降序），切换后选中项自动滚入可视区；**筛选维度由 `hugo.toml` 的 `[params.galleryFilters]` 控制开关**（year/location/category，缺省仅开启年份）；筛选切换以「下拉加载更多」分页模式重启网格——集合外隐藏、集合内重新分页（首批 12 张、滚动加载后续批次，任何筛选状态都保持下拉加载更多）；筛选状态同步到 URL（`?y=` 年份、`?l=` 地点英文 slug（对应足迹页文件名，如 guangdong/japan）、`?c=` 类型，`history.replaceState` 不产生历史记录，默认值不写入），直接打开带参数链接或浏览器后退自动恢复筛选；无匹配显示空状态文案并隐藏触发器；照片卡片补 `data-year/location/category` 属性驱动匹配

### Changed
- **代码去冗余**：档位判定改为阈值数组驱动（原 4 段嵌套三元）、行高公式收敛为唯一 rowHeight 助手（原 3 处实现）、删除可推导的 _incompleteStart 状态与 partitionRows 无用参数；弹层数据改存光点 dataset（去掉点数组回查与投影坐标回写）；时间线圆点 SCSS 去重；全站照片时间排序管线提取为 `partials/photo-sorted.html`、足迹地点注册表提取为 `partials/location-registry.html`（slug/URL/坐标一次构建，6 个模板共用）；足迹聚合改单趟累积（原嵌套 where/in）；筛选开关解析一次成 dict
- **轮播悬停不再暂停**：鼠标悬停不再暂停自动播放（仅键盘聚焦圆点时暂停）
- **瀑布流照片间距增大**：0.25em → 0.5em（行宽/行高计算自动读取真实间距，无需改动引擎）
- **移除全站面包屑**：分类/足迹/组照等所有页面去掉 breadcrumb 导航（多余元素），清理对应 CSS 与 i18n 键
- **照片卡片悬浮上移**：瀑布流悬停效果由「图片放大 scale(1.03)」改为「整卡轻微上移 translateY(-0.15em)」（弹簧曲线），与首页分类卡片一致但幅度更小（分类卡片为 -0.35em）
- **超窄屏照片行布局**：宽度 ≤500px 时照片网格每行 1–2 张——3:2 横构图独占一行（占满整行），竖构图绝不落单（与相邻横构图并排一行，尾行竖构图并入前一张横构图）；行基准档位新增超窄屏档（滞回回升 520px），与既有 768/1000 断点档位一致

### Fixed
- **批次尾行合并不生效（行末空白、照片被挤到下一行）**：`_incompleteStart` 去状态化时用「当前待加载队列非空」推导尾行，但尾批到达时队列已被消费，导致上一批未完成尾行不再与下一批合并——卢村秋景右侧留白、黛瓦灯影另起一行即此症状；改为按「上一批最后一行是 ragged（左对齐尾行）」推导（有新批次到达时 ragged 尾行必为待补齐尾行），恢复尾行合并
- **筛选切换后照片乱序**：行容器拍平（flattenRows）时照片被追加到网格末尾，多次切换筛选后游离照片与行内照片的相对顺序反转、不再按时间排序——改为插回第一个游离照片之前，保持文档序=时间序
- **首屏行宽偏差隐患**：行容器出现前 getRowGap 回退硬编码 4px（间距已改为 0.5em/8px），导致首批行宽计算偏差——改为读网格自身 rowGap 并缓存
- **SPA 换页监听器泄漏**：masonry 的 ResizeObserver 与无限滚动的 scroll 监听在换页后仍持有已脱离文档的网格子树——初始化时断开旧观察/旧监听（无限滚动清理提前到早退之前）；gallery-filter 的窗口 resize 监听改为模块级单例

## [0.9.0] — 2026-07-01

### Added
- **精選分類**：新增 `/featured/` 页面，自动收集所有标记 `featured = true` 的照片（跨分类、按时间排序）；首页分类卡片自动统计精选数量并以最新精选照片为封面，精選卡片置於首位（其余分类权重依次后移）
- **精選单张展示**：組照照片標記精選時僅展示該單張（不帶組照鏈接與徽章，標題為照片自身 alt），組照內頁標記精選也照常顯示；`photo-card` 参数 `isInSeriesPage` 重命名为 `asIndividual`

### Changed
- **首页改版为全屏轮播**：轮播展示按时间降序最新的 12 张精选图（`featured=true`），充满整个页面（`object-fit: cover` 居中适当裁剪、无白边）；标题与副标题悬浮在轮播图左下角（底部渐变压暗保证可读）；自动播放 4s/张 + 左右箭头 + 圆点，悬停/聚焦暂停；点击照片可打开灯箱；分类入口移到轮播图下方，下拉滚动后可见（滚动进入视口时交错渐入）
- **顶部导航栏透明**：页面顶部时 header 背景完全透明（无背景/边框/模糊），下拉滚动（>10px）后显示背景色与毛玻璃
- **照片网格改为两端对齐行布局（自然行高，零裁切）**：行高 = (行宽 − 间距 − 边框) / 宽高比之和，由本行照片内容自然决定、恰好铺满容器；贪心分行以「每行 N 张 3:2 宽幅照片」为参考值，边界处比较「停在此处 / 纳入下一张」取行高最接近参考值的方案——行高天然落在参考值 ±10% 内（肉眼看基本一致）；**行基准档位与屏幕宽度对应（断点与汉堡图标一致）**：≤768px 每行 2 张基准、769–1000px 每行 3 张基准、>1000px 每行 4 张基准（滞回 788/1020）；照片严格保持自身长宽比（`object-fit: cover` 仅兜底取整误差），绝不拉伸、绝不粗暴裁切、行末不留空白；**最后一行（照片耗尽、只剩一两张时）不强行对齐：行高封顶参考值、右侧留白，照片高度与其他行一致**；宽屏每行至少 2 张，独占一行的照片按自然比例显示；按时间顺序横向逐行加载（60ms/张），resize 由 JS 重排（不改变照片顺序）；间距 0.25em；灯箱放大仍为原图比例
- **照片卡片悬浮效果**：悬停时卡片不再上移，改为照片本身轻微放大（`scale(1.03)`，带回弹的弹簧曲线），位置固定；**卡片不显示任何元信息**（悬停无标题），标题与完整元信息仅在灯箱放大后显示——通过 `data-title` 等属性传入灯箱，放大图底部显示：第一行标题，第二行地点/日期/拍摄参数（各带 SVG 图标，组间空格分隔，分类标签不显示）

### Fixed
- **行末照片换行错位**：容器宽度向下取整并留 2px 安全余量、图片宽度只舍不入，杜绝四舍五入误差与滚动条出现/消失导致的整行超宽换行（行末留白、行内“高度不一致”均由此引起）；网格挂 `ResizeObserver`，尺寸变化自动重排行布局
- **「已加载全部照片」文案保留**：加载完成后不再 2 秒后移除；全部照片不足一页时也直接显示完成文案
- **下拉加载卡在「载入中」**：每批加载完成后检查触发器是否仍在视口内——在视口内则直接继续加载下一批，不再依赖「离开→进入」的滚动转变（此前照片未把触发器推出屏幕时观察器不会再次触发，需上下滚动才能继续）
- **无限滚动不再提前触发**：观察器底部负边距 120px，触发器进入视口 120px 后才加载，避免还没滚到最下方就提前加载
- **灯箱毛玻璃背景**：放大照片时背景改为当前照片铺满屏幕（`object-fit: cover`）+ 模糊（24px）+ 压暗层的毛玻璃效果，切换照片时背景跟随主图
- **拖拽变宽/变窄时布局来回跳跃、行末错位**：resize 改为「先按比例缩放照片（行成员冻结不动）、仅跨窄屏断点才重新分行」；窄屏断点（700px）加滞回（≤660 进窄屏、≥740 回宽屏）；行划分在揭示新批次后以全部照片为坐标系保存复用；**重排改为 rAF 逐帧执行（去掉 100ms debounce）**——此前 debounce 滞后使布局宽度停留在旧值、行宽超过已变窄的容器导致每行末张换行错位；同时清除残留 inline margin
- **无限滚动时旧照片位置变化**：揭示新批次改为只对新批次分行（已显示照片的行划分与位置永久不变，原独占一行的照片保持独占）；跨断点重分行与揭示使用同一规则（含边界微调），窄屏→宽屏切换后的布局与初次宽屏一致
- **行末错位（引擎行与视觉行不一致）**：每个引擎行改为显式 `.masonry-row` 行容器，引擎行 = 视觉行，杜绝 flex 自动换行把相邻行合并导致的错位
- **批次末尾行等待补齐**：每批末尾行按统一行高左对齐等待，下一批到达时合并重新组成完整行（尾行照片的最终大小由补齐后的行内容决定，不做单独裁满整行的处理）；全部照片加载完后真正的最后一行保持左对齐留白
- **SPA 首跳瀑布流空白**：未揭示照片的 `is-hidden` 改为由 `initMasonry` 统一添加（baseof 内联脚本在 SPA 注入时不执行，此前未隐藏的照片以原始尺寸占据版面、把已排好的行顶到页面底部）；图片改为 `data-src` 按批显式加载（不依赖浏览器原生懒加载）；揭示等待测量最多 800ms——快速路径直接用真实比例（动画连贯），慢速路径先按兜底比例揭示、测量完成后等动画结束再校正（不打断动画）
- **照片卡片圆角与组照徽章缩小**：0.5em → 0.25em；组照徽章整体缩小（高度 2em → 1.5em，图标与数字同步缩小）
- **照片元信息悬浮显示**：瀑布流不再在照片下方单独展示元信息，改为透明渐变底悬浮覆盖在图片底部（仅标题，字号 1em→0.9em、字重 600→400），鼠标悬停/键盘聚焦时**纯淡入浮现（无上移动画）**；渐变阴影减弱（黑 0.8→0.6）；触屏设备（无悬停）元信息常显
- **作品卡结构收敛**：`photo-wrapper` 统一改为 div 容器，组照封面链接缩为内层 `a.series-link`（避免 a 嵌套 a）；灯箱点击委托增加链接守卫；分类标签链接移除，清理相关 CSS/i18n 冗余条目
- **首页标题被导航栏遮挡**：`categories-grid` 加 `margin-top: 4.5em`
- **宽窄切换首页标题间距突变**：删除移动端 `padding: 2em` 覆盖
- **移动端导航遮挡正文**：统一各页面 `margin-top: 4.5em` 避开固定 header

## [0.8.0] — 2026-07-01

### Added
- **404 页面**：含返回首页链接，完整 i18n
- **无障碍支持**：skip-to-content 跳转链接、全局 `:focus-visible` 焦点样式、aria-label 全部走 i18n
- **SEO**：meta description、canonical、Open Graph（含封面图）、Twitter Card

### Changed
- **内联样式收编 SCSS**：`index.html`、`404.html`、series 提示文字
- **冗余样式清理**：删除重复 `:focus-visible` 规则；`fadeInUp` 重命名为 `fadeIn`；`revealCategoryCards` 加空守卫

### Fixed
- **硬编码颜色**：`#fff` → `rgba(var(--rgb-white), 1)`，5 处阴影 `rgba(0,0,0,x)` → `rgba(var(--rgb-black), x)`
- **过渡时长统一**：懒加载 `filter/opacity`、masonry-item `transform/opacity`、category-card `opacity` 全部统一到匹配时长
- **足迹页面黑白切换过渡补齐**：竖线、圆点、日期、标题、计数、+N 卡片、结束语
- **首页分类卡片背景色过渡**：补齐 `background-color` 过渡
- **废弃 API 清理**：`header-scroll.js` 的 `pageYOffset` → `scrollY`
- **.gitignore 补充忽略项**：`.DS_Store`/`Thumbs.db`/`*.log`/`.vscode/`/`.idea/`/`node_modules/`

## [0.7.1] — 2026-06-29

### Changed
- **移动端导航图标**：菜单文字左侧显示图标（首页/作品/足迹/关于），宽屏隐藏；图标 0.85em + 微调对齐；下划线仅划文字不划图标
- **关于页版权声明**：底部新增摄影作品版权说明，顶部带分隔线
- **首页分类卡片入场**：改为与瀑布流一致的 `translateY` 滑入动画（JS 60ms 交错），不再用 CSS animation（避免覆盖 hover）
- **足迹结束语**：字体改为 `var(--font-meta)`，去掉斜体，与日期统一

- **SCSS 清理**：合并重复 `fadeInDown`→`fadeInUp`，删除未用变量 `--color-accent-50`/`--color-dot-*`/`--size-h2`，删除未用选择器 `.debug-info`/`.photo-placeholder`
- **JS 清理**：简化 `infinite-scroll` 冗余计时器；`lightbox` 守卫提前；`masonry`/`lazy-load` 去多余 export；`_allItems` 独立副本

### Fixed
- **移动端导航菜单项点击收回动画**：滑入顶部+淡出，不再直接消失
- **足迹单页/系列详情页补无限滚动**：无触发器导致超过 12 张的照片永不加载
- **短页面无限滚动永不触发**：`wasIntersecting` 状态追踪在短页面失效
- **足迹卡片不足四张等比收窄**：缩略图保持原尺寸；取消缩略图 hover 放大双重动画
- **主题切换/汉堡图标动画卡顿**：`transform` 与 `opacity` 统一时长曲线（`0.3s cubic-bezier(0.4, 0, 0.2, 1)`）
- **SPA 换页破坏作品排序**：`_allItems` 被 `shift` 破坏原始排序
- **黑白切换颜色过渡补齐**：header/footer 边框、网站名称、汉堡横线、照片卡片、gallery-header、关于页、首页分类卡片

## [0.7.0] — 2026-06-29

### Changed
- **全局动画增强**：新增 `--transition-spring` 变量（弹性缓动）、`body` 明暗主题过渡、`fadeInUp/Down` 全局关键帧
- **页面切换**：拦截站内导航，仅替换 `.main-content`，header/footer/Lightbox 不重载；History API 支持前进后退；切换后自动更新导航高亮、关闭移动菜单
- **导航栏**：下划线改为 `scaleX` 从中心展开 + `will-change` GPU 优化；header 背景平滑过渡
- **主题切换**：太阳光线向内收缩 + 核心圆与弯月交叉淡入（取代整图标旋转缩放）；`transform` 与 `opacity` 统一 0.4s 同步过渡
- **汉堡菜单**：三条线始终绝对定位，纯 `transform` 驱动叉号动画，交点精确居中
- **分类卡片**：交错淡入入场、hover 弹簧抬升 + 阴影（与照片卡片统一）
- **照片瀑布流**：逐张渐入揭示（JS + CSS）、hover 弹簧抬升 + 阴影、分类标签 hover 弹出
- **Lightbox**：图片 + 标题 + 说明同步淡入淡出切换；关闭按钮 hover 弹簧旋转（纯 SVG，不缩放按钮）；左右箭头仅 hover 时淡入浮现；控件尺寸统一 3em，窄屏不缩小
- **关于页**：头像/设备组交错淡入、头像 hover 弹簧旋转、设备标签 hover 变色
- **足迹时间线**：圆点弹入动画（`dotPulse`）、卡片 hover 弹簧抬升、缩略图 hover 弹出
- **页脚**：链接 hover 发光（`text-shadow`）
- **返回顶部**：弹簧弹入 + hover 上浮，页面切换后正确重新绑定
- **懒加载**：图片模糊渐清（`blur(10px) → 0`），页面切换复用已有 Observer
- **列数切换 FLIP**：使用平滑缓动替代弹簧曲线，过渡完成后清理 inline style
- **无限滚动**：仅从不可见→可见转变时触发（防初始误触）；800ms 延迟开始观察；滚动到底后转圈 700ms 再加载
- **模块防重入**：masonry、lightbox、timeline、lazy-load、back-to-top 加守卫/清理，支持页面切换后安全重新初始化

### Fixed
- **首页排除关于页卡片**：`about` section 加入 `excludeSections`，避免关于页作为分类卡片出现在首页
- **分类卡片 hover 上移不生效**：CSS animation 覆盖 transform
- **SPA 换页导航下划线不更新**：页面切换后高亮不跟随

## [0.6.0] — 2026-06-28

### Changed
- **全部按需分配列**：首批照片也不再预分配，改为逐张揭示时实时测最矮列放入（`revealBatch`），确保加载过程中的列高始终均衡
- **高度比较加容差**：列高差 0.5px 以内视为相等，此时选照片数量更少的列，避免浮点精度导致堆积
- **揭示批次复用**：`initMasonry` 不再预分配，`infinite-scroll` 复用 `revealBatch`
- **Lightbox 升级**：新增左右箭头切换照片（半透明底+SVG 图标），支持键盘 ← → 导航；关闭按钮改用 SVG；手机端箭头缩小并叠加在图片上不占空间
- **关于页面**：新增 `/about/` 页面，展示头像、个人简介、设备工具列表，配置集中在 `hugo.toml` 的 `[params.author]`
- **SVG 统一管理**：所有 SVG 图标集中到 `data/svg.toml`，模板通过 `{{ $.Site.Data.svg.xxx | safeHTML }}` 引用，`baseof.html` 三处硬编码改为引用；新增 `x`、`chevron_left`、`chevron_right` 图标
- **关于页结构精简**：去除大标题「設備與工具」，保留分类小标题；清理冗余 `.about-section` 包裹层及 SCSS、i18n 无用键值

### Fixed
- **首批照片堆积第一列**：列高相等时 12 张全部堆积到第一列
- **两列模式列高不均衡**：列高微差导致
- **组照详情页照片排序**：改为 `asc`，按 photo.toml 原始顺序展示

## [0.5.4] — 2026-06-27

### Changed
- **足迹时间线重新设计**：日期移到卡片上方、竖线+圆点在左侧、卡片式布局
  - 移除独立日期列，结构简化为 `.timeline-node` > date + card
  - 竖线和圆点统一用 CSS 变量控制（`--tl-line-left/top/bottom`、`--tl-dot-left/top`、`--tl-node-pad`）
  - 宽屏竖线与卡片间留小间隙，窄屏卡片左缘紧贴竖线、日期文字加左距防重叠
  - 结束语新增圆点
- **SCSS px → em 统一**：`_footprint.scss` 和 `_gallery.scss` 中长度值改为 em
- **首页轮播图自动选图**（已移除）：新增 `heroMode` 配置（`auto`/`custom`/`none`），后因性能考虑完全移除轮播功能

### Removed
- **首页轮播图**：删除 `hero-slider.js`、`_hero.scss`，首页直接进入分类卡片区域

### Fixed
- **足迹时间线日期换行与竖线重叠**
- **窄屏圆点与竖线未对齐**

## [0.5.3] — 2026-06-27

### Changed
- **加载动画**：12 张照片改为逐张揭示，每张间隔 60ms（首张延迟 300ms），瀑布流自上而下逐个淡入
- **按需分配列**：隐藏照片不再预分配到列中，改为 `loadMore` 时逐张放入当前最矮列后解除隐藏
- **混合分配策略**：可见照片分配采用"前 N 张 round-robin（保证首行时间序）+ 后续最短列优先（均衡列高）"
- **排序增强**：同日照片改用 photo.toml 数组索引作为次要排序键（`time-索引`）
- **SCSS 优化**：`transition: all` → 具体属性；合并重复淡入动画；移除未使用变量；颜色命名规范化；引入 RGB 分量变量

### Fixed
- **同日照片排序不稳定**：Hugo `sort` 非稳定排序，改为构建 `time-索引` 复合键。`time` 先经 `time.Format` 标准化为 `YYYY-MM-DD HH:MM:SS`
- **移动端首帧闪现三列**：`column-count` 与 `display:flex` 冲突，改为 JS 就绪前后两套独立 CSS（`.masonry-ready` 切换）
- **resize 后加载更多挤入同列**

## [0.5.2] — 2026-06-27

### Fixed
- **resize 后行内照片顺序错乱**：`rebuildAndDistribute` 从最短列优先改为 round-robin，保证每行始终按时间横排

## [0.5.1] — 2026-06-27

### Fixed
- **移动端首帧闪现三列再跳一列**：`column-count` 和 `display:flex` 冲突导致 fallback 失效，改为 JS 就绪前后两套独立 CSS（`.masonry-ready` 切换）

## [0.5.0] — 2026-06-27

### Added
- **瀑布流 JS 引擎**（`masonry.js`）：显式列容器 + round-robin 初始分配，替代 CSS `column-count`
- **resize FLIP 动画**：列数互切时位移+缩放平滑过渡（0.35s），自动保持滚动位置
- **足迹时间线 FLIP 动画**（`timeline-anim.js`）：JS 接管整卡 flex 布局、缩略图网格列数、竖线/圆点位置，跨越 768px 断点时统一 FLIP
- **inline 隐藏脚本**（`baseof.html`）：同步执行，在浏览器触发 lazy loading 前标记首批之外的 `.is-hidden`

### Changed
- **首屏加载策略**：inline script → masonry 初始化 → infinite-scroll 分发的三阶段管线
- **无限滚动基于时间序索引**：不依赖 DOM 顺序；加载延迟 300ms → 800ms
- **移动端导航**：汉堡按钮 `display:none` → `visibility+opacity` 淡入淡出；菜单动画由 JS 动态注入 transition（`transitionend` 后清除）
- **CSS 架构**：移除 `_responsive.scss` 中由 JS 接管的规则（`.masonry-grid` flex-direction、`.timeline-gallery` 列数、`.timeline-node` / `.timeline-date` 移动端布局）。竖线/圆点改用 CSS 自定义属性（`--tl-line-left` 等）
- **全站内部链接**：`Permalink` → `RelPermalink`，`BaseURL` → `/`
- **FLIP 过渡时长统一**：`.masonry-item`、`.timeline-thumb`、`.series-badge`、`.timeline-content` 统一 `transition: transform 0.35s`

### Fixed
- **CSS columns 加载更多位置跳变**
- **resize 后隐藏项挤入同一列**：`rebuildAndDistribute` 脱离 DOM 后测高为 0 → 引入虚拟 `colHeights[]` 跟踪 + 入参 `firstMap` 预测量高度
- **FLIP 元素索引错配**：`allRendered.sort()` 原地排序导致 `firstRects[i]` / `lastRects[i]` 非同一元素 → `Map<Element, Rect>` 按元素查找
- **FLIP 缩放原点跳变**：Play 阶段清除 `transformOrigin` 导致缩放原点从 `top left` 跳回 `center` → 保留不清除
- **visibility:hidden 阻断原生懒加载**：移除，用同步 inline script + round-robin 替代
- **初始分配强制同步布局**：`getBoundingClientRect()` 每轮强制同步 layout → round-robin 替代最短列
- **足迹 +N 未计组照内页**
- **组照徽章 FLIP 时长不一致**：0.3s vs 0.35s，与卡片不一致
- **移动导航跨断点闪烁**：跨越 768px 断点时从桌面可见态过渡造成闪烁

## [0.4.0] — 2026-06-16

### Added
- **组照徽章数量显示**：组照封面图右上角徽章新增照片数量，胶囊形状展示图标 + 数字

### Changed
- **统一颜色变量形式**：所有基础色值从 `#hex` 统一改为 `rgba()` 形式，保持与语义化变量一致
- **足迹时间线布局优化**：最大宽度从 800px 放宽至 1100px，时间列加宽（60px → 80px），间距增大（2em → 2.5em），时间字体略微放大
- **样式组织**：组照徽章窄屏响应式样式从 `_gallery.scss` 迁移至 `_responsive.scss`

### Fixed
- **修复组照照片数量统计**：各分类页、足迹页、地区详情页的照片总数现在正确计入组照内页照片，而非仅统计封面和单图

## [0.3.0] — 2026-06-15

### Added
- **组图系列功能**：多张照片可归入同一主题系列，封面图显示组照图标，点击跳转至系列详情页
  - 新增 `series` 和 `is_cover` 字段支持
  - 新增 `/series/` 组照合集列表页
  - 新增系列详情页，展示组内全部照片
  - 照片卡片根据上下文自动切换渲染模式（封面链接 / 普通预览）
- **组照徽章 SVG 图标**
- **Glyph Correction 本地字体注入**：通过 `@font-face` 加载 `glyph-correction.woff2`，修复中文引号等标点符号在不同字体下的显示不一致问题
- **组照相关 i18n 文案**：`view_series`、`series_collection`、`total_photos`、`series_count`、`no_series`、`no_series_hint`、`no_photos_in_series`、`no_series_match_hint`

### Changed
- **照片卡片重构**：`photo-card.html` 支持 `isInSeriesPage` 上下文，自动区分组照封面与普通照片的渲染逻辑
- **字体栈重构**：支持多字体逗号分隔配置，自动解析并生成带引号的 CSS `font-family` 回退栈
- **Glyph Correction 纳入默认字体栈**：标题与正文字体默认增加 `Glyph Correction` 作为首选字体
- **组照空状态提示 i18n 化**：列表页和详情页的空状态提示改用 i18n 字符串

## [0.2.0] — 2026-06-09

### Added
- **首页 Hero 轮播图**：`heroImages`、`heroInterval` 配置
- **作品合集页**：`/gallery/` 按时间倒序展示全部照片
- **无限滚动加载**：照片超过 12 张时分批加载，滚动到底部自动触发
- **足迹时间线页**（`/footprint/`），按地区整理拍摄足迹

### Changed
- **首页分类封面长宽比调整**：优化视觉一致性
- **明暗主题切换图标尺寸微调**

### Removed
- **首页移除汇总页面入口**
- **足迹独立样式文件**：`_footprint.scss` 删除，足迹样式合并至 `_responsive.scss`

### Fixed
- **修复文字显示异常**

## [0.1.0] — 2026-06-07

### Added
- **项目初始化**：PhotoFolio 主题诞生
- **瀑布流布局**：CSS 多列瀑布流展示照片，宽屏三列，响应式适配
- **Lightbox 灯箱**：点击照片全屏预览，展示 EXIF 信息
- **EXIF 信息展示**：焦距、光圈、快门、ISO
- **暗色/亮色主题切换**：自动检测系统偏好，支持手动切换，统一颜色变量控制
- **PWA 支持**：Service Worker 离线缓存
- **Instant.page 预加载**：链接悬停预加载，提升浏览体验
- **照片描述字段**：Lightbox 中展示
- **返回顶部按钮**
- **中文排版优化**：Noto Serif TC、I.MingCP、LXGW WenKai TC 字体
- **CSS / JS 资源模块化重构**
- **响应式窄屏适配**
- **首页分类卡片与信息区边距优化**
