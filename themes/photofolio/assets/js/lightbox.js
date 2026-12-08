import { initLightboxDrawer } from './lightbox-drawer.js';
import { initLightboxSwipe } from './lightbox-swipe.js';
import { initLightboxMeta } from './lightbox-meta.js';
import { initLightboxBackdrop } from './lightbox-backdrop.js';
import { initLightboxGlow } from './lightbox-glow.js';
import { initLightboxCollection } from './lightbox-collection.js';
import { initLightboxStrip } from './lightbox-strip.js';
import { initLightboxAutoplay } from './lightbox-autoplay.js';
import { initLightboxCounter } from './lightbox-counter.js';
import { initLightboxFullscreen } from './lightbox-fullscreen.js';
import { initLightboxMagnify } from './lightbox-magnify.js';
import { initLightboxSwitch } from './lightbox-switch.js';
import { initLightboxAnalysisSection } from './lightbox-analysis-section.js';
import { initLightboxAnalysisHelp } from './lightbox-analysis-help.js';
import { initLightboxJournalRefs } from './lightbox-journal-refs.js';
import { loadEntry } from './entry-loader.js';
import { prefetchAnalysis as prefetchAnalysisData } from './lightbox-analysis-data.js';
import { BP_LIGHTBOX_NARROW } from './breakpoints.js';
import { revealUpToItem } from './masonry.js';
import { LIGHTBOX_CLOSE_EVENT } from './lightbox-bridge.js';
import { getRestartPromise, getPlanItems } from './masonry-state.js';

let inited = false;

export function initLightbox() {
    if (inited) return;

    const lightbox = document.getElementById('lightbox');
    const lightboxStrip = document.getElementById('lightbox-strip');
    const lightboxStripTrack = document.getElementById('lightbox-strip-track');
    const lightboxAutoplay = document.getElementById('lightbox-autoplay');
    const lightboxFullscreen = document.getElementById('lightbox-fullscreen');
    const lightboxCounter = document.getElementById('lightbox-counter');
    let autoplay = null; // 自动播放模块（switch 初始化后创建，钩子经闭包引用）
    let magnify = null; // 主图缩放模块（switch 初始化后创建，onPhotoOpen/onCloseStart 经闭包引用）
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxImgArea = lightbox ? lightbox.querySelector('.lightbox-media') : null; // 辉光层插入点（主图之前；lightbox 缺失时保持 null——下方守卫兜底）
    const lightboxImgLoading = document.getElementById('lightbox-img-loading');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxSolarTerm = document.getElementById('lightbox-solar-term');
    const chipsEl = document.getElementById('lightbox-chips');
    const lightboxMeta = document.getElementById('lightbox-meta');
    const lightboxMetaPlace = document.querySelector('#lightbox-meta-place .lightbox-meta-text');
    const lightboxMetaDate = document.querySelector('#lightbox-meta-date .lightbox-meta-text');
    const lightboxClose = document.getElementById('lightbox-close');
    const btnPrev = document.getElementById('lightbox-prev');
    const btnNext = document.getElementById('lightbox-next');
    // dialog 语义：打开时背景页（头部/主内容/页脚）对键盘与读屏器隐藏
    //（inert——灯箱自身在壳层、不在这三个元素内），关闭时恢复
    const pageRoots = [
        document.querySelector('.site-header'),
        document.getElementById('main-content'),
        document.querySelector('.site-footer'),
        // body 直属焦点元素：skip-link 的 z-index 高于灯箱，back-to-top 在滚动后
        // 可见；不纳入 inert 时 Tab 可离开模态并把 skip-link 画在灯箱之上
        document.querySelector('.skip-link'),
        document.getElementById('back-to-top')
    ].filter(Boolean);
    // 元信息面板（桌面右栏 / 窄屏底部抽屉）
    const panel = document.getElementById('lightbox-panel');
    const panelDetails = document.getElementById('lightbox-panel-scroll');
    const panelToggle = document.getElementById('lightbox-panel-toggle');
    const exifList = document.getElementById('lightbox-exif');
    const histogramEl = document.getElementById('lightbox-histogram');
    const histLegendEl = document.getElementById('lightbox-hist-legend');
    const paletteWrap = document.getElementById('lightbox-palette-wrap');
    const paletteEl = document.getElementById('lightbox-palette');
    const tonalWrap = document.getElementById('lightbox-tonal-wrap');
    const tonalName = document.getElementById('lightbox-tonal-name');
    const tonalZoneStrip = document.getElementById('lightbox-zone-strip');
    const tonalZoneBracket = document.getElementById('lightbox-zone-bracket');
    const tonalFracShadow = document.getElementById('lightbox-tone-ratio-shadow');
    const tonalFracMid = document.getElementById('lightbox-tone-ratio-mid');
    const tonalFracHigh = document.getElementById('lightbox-tone-ratio-high');
    const tonalFracText = document.getElementById('lightbox-tone-frac-text');
    const tonalDr = document.getElementById('lightbox-tonal-dr');
    const tonalP50 = document.getElementById('lightbox-tonal-p50');
    const satWrap = document.getElementById('lightbox-sat-wrap');
    const satName = document.getElementById('lightbox-sat-name');
    const satHist = document.getElementById('lightbox-sat-hist');
    const hueWrap = document.getElementById('lightbox-hue-wrap');
    const hueName = document.getElementById('lightbox-hue-name');
    const hueHist = document.getElementById('lightbox-hue-hist');
    const hueAxis = document.getElementById('lightbox-hue-axis');
    const analysisErrorEl = document.getElementById('lightbox-analysis-error');
    const chartHelpPop = document.getElementById('lightbox-chart-help-pop');
    // 观鸟图鉴（详情栏底部）：仅带 species 的照片显示；数据随灯箱壳内嵌
    const lightboxBirdSlot = document.getElementById('lightbox-bird-slot');
    const lightboxBird = document.getElementById('lightbox-bird');
    const lightboxBirdTrigger = document.getElementById('lightbox-bird-trigger');
    const lightboxBirdBody = document.getElementById('lightbox-bird-body');
    const lightboxBirdName = document.getElementById('lightbox-bird-name');
    const lightboxBirdSources = document.getElementById('lightbox-bird-sources');
    // 日誌引用（详情栏末尾折叠区）：仅被日誌引用的照片显示；数据随灯箱壳内嵌
    const lightboxJournalRefsSlot = document.getElementById('lightbox-journal-refs-slot');
    const lightboxJournalRefs = document.getElementById('lightbox-journal-refs');
    const lightboxJournalRefsTrigger = document.getElementById('lightbox-journal-refs-trigger');
    const lightboxJournalRefsBody = document.getElementById('lightbox-journal-refs-body');
    const lightboxJournalRefsList = document.getElementById('lightbox-journal-refs-list');
    const lightboxJournalRefsCollapse = document.getElementById('lightbox-journal-refs-collapse');
    // 图像分析默认收起、只在点击触发行时展开渲染；分析结果 JSON（压缩后约
    // 3.6KB）在打开/切图时预取当前 ±1 照片（见 lightbox-switch），展开时直接
    // 命中缓存——不再探测下载 w_1024 采样图（旧版打开/切图即下载数百 KB）。
    // 展开/收起过渡：wrapper max-height + opacity——展开走 class 兜底大值
    // （内容高度未知、加载后增长），收起先按当前 clientHeight 内联定值再移除
    // is-open（从固定大值收起会在动画前段无可见变化、有停顿感）
    const analysisTrigger = document.getElementById('lightbox-analysis-trigger');
    const analysisWrap = document.getElementById('lightbox-analysis');
    const analysisCollapse = document.getElementById('lightbox-analysis-collapse');
    // 窄屏灯箱主图降档判定（宽度取 params.imageSizes.lightboxNarrow，默认
    // 1280）：与抽屉断点一致（单源见 breakpoints.js）——初始化时创建一次
    const narrowLightbox = window.matchMedia(`(max-width: ${BP_LIGHTBOX_NARROW}px)`);
    const narrowWidth = parseInt(lightbox.dataset.narrowWidth, 10) || 1280;

    // 随图片同步淡入的元信息元素：打开时全部隐藏，图片加载完成后统一揭示——
    // 标题 / 分类与系列胶囊 / 地点日期简行 / EXIF / 分析触发行 / 直方图与色卡 / 影调与色彩
    const revealSynced = [
        lightboxCaption, chipsEl, lightboxMeta, exifList, analysisTrigger,
        paletteWrap, tonalWrap, satWrap, hueWrap, analysisErrorEl,
        lightboxBirdSlot, lightboxJournalRefsSlot,
    ].filter(Boolean);

    if (!lightbox || !lightboxImg) return;

    // 背景层的插入点：顶栏之前（层按 DOM 顺序叠放，新层在后、天然压在上层）
    const backdropInsertBefore = lightbox.querySelector('.lightbox-topbar');

    // 触屏滑动切图（先于 drawer 创建：方向仲裁直接注入、无需可变引用桥接；
    // getGlow/onSwitch 经惰性闭包指向 switchModule 方法——事件期才求值）
    const swipe = initLightboxSwipe({
        img: lightboxImg,
        area: lightboxImgArea,
        getGlow: () => switchModule.getActiveGlow(),
        onSwitch: (dir, dx) => {
            if (lightbox.classList.contains('is-zoomed')) return; // 缩放中禁止切图
            // 用户主动滑动切图属于手动导航：即使全屏闲置的首次按下被
            // autoplay 豁免，也在此停止自动播放（2026-11-03 审查修复）
            if (autoplay) autoplay.stop();
            if (dir > 0) switchModule.next(dx); else switchModule.prev(dx);
        },
        // 缩放中单指/双指归 magnify 模块；切图动画/主图加载中也禁止接管
        //（2026-11-10 审查 #18：接管会取消 swapIn，但 open 已提交索引/URL）
        isBlocked: () => lightbox.classList.contains('is-zoomed') || switchModule.isBusy()
    });

    // 窄屏/中屏底部抽屉（≤1000px）：展开/收起、滚轮与拖动手势（独立模块，见 lightbox-drawer.js）；
    // dirVerdict：触屏方向仲裁（未决冻结抽屉、垂直交还、水平结束拖拽）
    const drawer = initLightboxDrawer({
        lightbox, panel, panelDetails, panelToggle, metaEl: lightboxMeta,
        dirVerdict: () => swipe.getVerdict(),
        // 底部缩略图条占用的高度：抽屉上限扣除后图片区仍保持约半屏
        reservedBottom: () => (lightboxStrip ? lightboxStrip.offsetHeight : 0)
    });

    // 觀鳥圖鑑与图像分析渲染器按需加载（独立 entry，首次用到才下载）：
    // 分析要展开才渲染、图鉴只在鸟种照片出现，两者都不该计入灯箱首开；
    // 分析数据预取走 lightbox-analysis-data（只拉 JSON、不加载渲染器）（2026-11-15）
    let birdGuide = null;
    let birdLoading = null;
    function ensureBirdGuide() {
        if (birdGuide) return Promise.resolve(birdGuide);
        if (birdLoading) return birdLoading;
        birdLoading = loadEntry('lightbox-bird').then((mod) => {
            birdGuide = mod.initLightboxBird({
                block: lightboxBird, trigger: lightboxBirdTrigger, body: lightboxBirdBody,
                nameEl: lightboxBirdName, sourceList: lightboxBirdSources, drawer,
                // 桌面收起居中补偿与图像分析共用（标题/胶囊/详情区 + 面板）
                panel, panelDetails, caption: lightboxCaption, chipsEl,
                // 切到无图鉴的照片时，块内聚焦节点被隐藏，焦点交给常显的关闭按钮
                fallbackFocus: lightboxClose
            });
            return birdGuide;
        }).catch((err) => {
            birdLoading = null; // 失败允许下次重试
            throw err;
        });
        return birdLoading;
    }

    let analysis = null;
    let analysisLoading = null;
    function ensureAnalysis() {
        if (analysis) return Promise.resolve(analysis);
        if (analysisLoading) return analysisLoading;
        analysisLoading = loadEntry('lightbox-analysis').then((mod) => {
            // 直方图已并入影调区块：RGB 通道曲线 + 三分区/P50/剪裁注释同图展示
            analysis = mod.initLightboxAnalysis({
                paletteWrap, paletteEl, errorEl: analysisErrorEl,
                tone: {
                    wrap: tonalWrap, name: tonalName, histEl: histogramEl, legendEl: histLegendEl,
                    zoneStripEl: tonalZoneStrip, zoneBracketEl: tonalZoneBracket,
                    fracs: [tonalFracShadow, tonalFracMid, tonalFracHigh], fracText: tonalFracText,
                    dr: tonalDr, p50: tonalP50
                },
                sat: { wrap: satWrap, name: satName, histEl: satHist },
                hue: { wrap: hueWrap, name: hueName, histEl: hueHist, axisEl: hueAxis },
                onDone: () => {
                    // 分析完成（缓存命中/拉取成功/失败）：图表高度变化后刷新抽屉箭头
                    drawer.refresh();
                }
            });
            return analysis;
        }).catch((err) => {
            analysisLoading = null;
            throw err;
        });
        return analysisLoading;
    }

    // 分析当前照片：仅展开态渲染；首次展开触发渲染器 entry 加载
    function analyzeCurrent() {
        if (!analysisWrap || !analysisWrap.classList.contains('is-open')) return;
        const p = switchModule.current();
        if (!p) return;
        ensureAnalysis()
            .then((a) => a.analyze(p.slug, p.hash))
            .catch((err) => {
                console.warn('[lightbox] analysis module load failed:', err);
                // 渲染器没加载起来时它内部的失败路径（hideAll + 失败卡）不可达：
                // 这里兜底隐藏空图表框并显示失败提示卡；下次展开会重试加载
                [paletteWrap, tonalWrap, satWrap, hueWrap].forEach((w) => {
                    if (w) w.style.display = 'none';
                });
                if (analysisErrorEl) analysisErrorEl.hidden = false;
                drawer.refresh();
            });
    }

    // 日誌引用列表（独立模块见 lightbox-journal-refs.js）：详情栏末尾折叠区，
    // 按照片 slug 从构建期反查表列出全部引用文章；开合状态跨切图保持、关闭复位
    const journalRefs = initLightboxJournalRefs({
        block: lightboxJournalRefs, trigger: lightboxJournalRefsTrigger, body: lightboxJournalRefsBody,
        list: lightboxJournalRefsList,
        collapseBtn: lightboxJournalRefsCollapse, slotEl: lightboxJournalRefsSlot,
        drawer, panel, panelDetails, caption: lightboxCaption, chipsEl,
        fallbackFocus: lightboxClose
    });

    // 元信息面板渲染（独立模块见 lightbox-meta.js）：简行/EXIF/胶囊填充
    const meta = initLightboxMeta({
        chipsEl,
        metaEl: lightboxMeta,
        metaPlaceEl: lightboxMetaPlace,
        metaDateEl: lightboxMetaDate,
        exifList
    });

    // 毛玻璃背景层（独立模块见 lightbox-backdrop.js）：层栈/淡入淡出/剪枝
    const backdrop = initLightboxBackdrop({
        container: lightbox,
        insertBefore: backdropInsertBefore
    });

    // 辉光层（独立模块见 lightbox-glow.js）：层栈/就绪门控/淡入/剪枝
    const glow = initLightboxGlow();

    // 作品集合与预加载（独立模块见 lightbox-collection.js）：收集/邻居预载/照片 URL 同步
    const collection = initLightboxCollection({ shortLens: meta.shortLens, narrowWidth });

    // 底部缩略图条（独立模块见 lightbox-strip.js）：当前集合构建、点击切图、
    // 当前项自动跟随；open 的 onPhotoOpen 钩子把集合与索引同步给本模块
    const strip = lightboxStrip && lightboxStripTrack
        ? initLightboxStrip({
            lightbox,
            strip: lightboxStrip,
            track: lightboxStripTrack,
            thumbWidth: parseInt(lightboxStrip.dataset.stripThumbWidth, 10) || 240,
            cellLabelTemplate: lightboxStrip.dataset.stripCellLabel || '',
            onSelect: (index) => {
                if (lightbox.classList.contains('is-zoomed')) return; // 缩放中禁止切图
                switchModule.openAt(index);
            }
        })
        : null;

    // 当前照片编号（独立模块见 lightbox-counter.js）：左上角 001/050——
    // 随 switch 的 onPhotoOpen 同步（打开/切图/深链），关闭清空
    const counter = initLightboxCounter({ el: lightboxCounter });

    // 全屏（沉浸）模式（独立模块见 lightbox-fullscreen.js）：隐藏底部条与信息面板；
    // 退出时恢复抽屉布局、缩略图条当前项滚回中央
    const fullscreen = initLightboxFullscreen({
        lightbox, button: lightboxFullscreen,
        // 进入全屏：仅在实际缩放中才复位（全屏模式禁用缩放）；未缩放时不触碰
        // 主图内联 transform/transition，避免切图滑出/滑入途中点全屏把过渡清掉
        onEnter: () => { if (magnify && magnify.isActive()) magnify.reset(); },
        onExit: () => {
            if (strip) strip.recenter();
            drawer.refreshLayout();
            drawer.refreshFit();
        }
    });

    // 渲染整个元信息面板（标题 / 分类与系列胶囊 / 简行 / EXIF 分行 / 直方图与色卡）
    function renderPanel(p) {
        if (lightboxCaption) lightboxCaption.textContent = p.title;
        // 日期行左侧的节气标识：模板按日期查表，空值隐藏（2026-11-23）
        if (lightboxSolarTerm) {
            lightboxSolarTerm.textContent = p.solarTerm || '';
            lightboxSolarTerm.hidden = !p.solarTerm;
        }
        meta.render(p);
        // 分析只在展开态渲染（收起态只由切换管线预取数据、不绘制）；展开切图
        // 时旧图表保持显示，新数据就绪后按既有形变过渡替换
        analyzeCurrent();
        // 觀鳥圖鑑：有鸟种/观鸟系列才按需加载模块；已加载过则每次切换都更新
        // （切到非鸟照片时由模块负责折叠/空状态）。加载完成时以「当前照片」渲染，
        // 快速连切不会把旧照片的资料填进新照片
        if (p.species || p.birdGuide) {
            ensureBirdGuide()
                .then((bg) => {
                    const cur = switchModule.current();
                    if (cur) bg.render(cur);
                })
                .catch((err) => console.warn('[lightbox] bird module load failed:', err));
        } else if (birdGuide) {
            birdGuide.render(p);
        }
        // 日誌引用列表随照片切换重建；无引用时整块隐藏
        journalRefs.render(p);
        // 切图保持信息栏滚动位置（不回到顶部）：内容高度变化时浏览器自动把
        // scrollTop 钳制到新范围，抽屉的虚拟位置模型（展开程度 × 行程 + scrollTop）
        // 随之停在原位；标题换行/胶囊行数变化会改变头部与简行高度，需重测抽屉
        // 再重判箭头（内容变化后可能不触发 scroll 事件）
        drawer.remeasure();
    }

    // 切换管线（独立模块见 lightbox-switch.js）：open/close/prev/next 状态机、
    // 滑入滑出动画、辉光编排——分析区开合经钩子由本文件接线（两模块互不引用）
    const switchModule = initLightboxSwitch({
        lightbox, lightboxImg, lightboxImgLoading, lightboxImgArea,
        btnPrev, btnNext, revealSynced, narrowLightbox,
        collection, renderPanel,
        // 照片集合/索引变化时同步底部缩略图条与自动播放按钮可用性
        // （open 唯一入口，含首开/切图/深链）
        onPhotoOpen: (photos, index) => {
            // 上次关闭遗留的全屏/缩放态在首开（灯箱尚未激活）前复位：面板/条
            // 恢复可见，后续 drawer.reset 测量与 strip.sync 居中才有效
            if (!lightbox.classList.contains('active')) {
                fullscreen.reset();
                if (magnify) magnify.reset();
            }
            if (strip) strip.sync(photos, index);
            if (autoplay) autoplay.photoChanged(photos.length, index);
            counter.update(index, photos.length);
        },
        // 当前照片全尺寸主图加载完成/失败：自动播放开始当前照片的计时
        onPhotoReady: (index) => { if (autoplay) autoplay.photoReady(index); },
        // 分析数据预取（只拉 JSON、不加载渲染器）：当前照片 ±1，展开时直接命中；
        // 区块全部关闭时模板不渲染分析触发行，此时不发请求（与「关闭不请求」一致）
        prefetchAnalysis: (photos) => {
            if (!analysisTrigger) return;
            photos.forEach((p) => prefetchAnalysisData(p.slug, p.hash));
        },
        glow, backdrop, swipe, drawer,
        closeBtn: lightboxClose, pageRoots,
        // 切图前取消窄屏开合锚定：旧锚点/隐藏块不得继续改写新照片的 scrollTop
        onSwitchStart: () => {
            analysisControl.cancelCenterComp();
            analysisControl.cancelAnchor();
            birdGuide?.cancelCenterComp();
            birdGuide?.cancelAnchor();
            journalRefs.cancelCenterComp();
            journalRefs.cancelAnchor();
        },
        onClose: () => {
            analysisControl.reset();
            analysisHelp.close();
            birdGuide?.reset();
            journalRefs.reset();
            if (autoplay) autoplay.stop();
            counter.reset();
            fullscreen.exitNative(); // 退出浏览器全屏；沉浸布局保留到关闭动画结束（下次首开 reset）
        },
        // 关闭前立即复位缩放（保留面板隐藏类到淡出结束，下一次首开 reset 摘除）
        onCloseStart: () => { if (magnify) magnify.resetForClose(); }
    });

    // 主图缩放（独立模块见 lightbox-magnify.js）：放大镜按钮/图片区滚轮/双指
    // 捏合，缩放后拖动平移；面板与缩略图条淡出但保留布局，不触发重排
    magnify = initLightboxMagnify({
        lightbox, img: lightboxImg, area: lightboxImgArea,
        content: lightbox.querySelector('.lightbox-body'),
        button: document.getElementById('lightbox-magnify'),
        // 全屏模式禁用主图缩放：按钮隐藏、滚轮/捏合/点击/双击均不响应
        isBlocked: () => !lightbox.classList.contains('active')
            || lightbox.classList.contains('is-fullscreen')
            || switchModule.isBusy(),
        cancelSwipe: () => swipe.reset(),
        cancelDrawerDrag: () => drawer.cancelDrag(),
        // 窄屏滚轮缩放门：抽屉完全收起时才允许开始滚轮缩放（否则滚轮只驱动抽屉）
        canStartWheelZoom: () => drawer.wheelZoomAllowed(),
        // 退出缩放：缩放期间 drawer 的 window resize 重算被跳过，这里统一补一次
        onExit: () => {
            drawer.refreshLayout();
            drawer.refreshFit();
        }
    });

    // 分析区开合控制（独立模块见 lightbox-analysis-section.js）：展开收起过渡、
    // 收起位置补偿、关闭静默重置——展开时渲染当前照片分析（数据通常已由切换
    // 管线预取就绪；缓存未命中时现场拉取，由本文件注入）
    const analysisControl = initLightboxAnalysisSection({
        trigger: analysisTrigger, wrap: analysisWrap,
        caption: lightboxCaption, chipsEl, panelDetails, panel,
        drawer,
        analyze: analyzeCurrent
    });

    // 图表说明气泡（独立模块见 lightbox-analysis-help.js）：各分析区块标题的
    // 问号按钮共用同一个 fixed 气泡（位置钳制在详情面板内）；Esc 由下方键盘
    // 处理先消费（只收气泡）
    const analysisHelp = initLightboxAnalysisHelp({
        lightbox, pop: chartHelpPop, panel
    });

    // 自动播放（独立模块见 lightbox-autoplay.js）：默认关闭、用户主动开始；
    // 末张由 next 回绕循环；手动操作/后台标签页停止或暂停（详见模块注释）
    if (lightboxAutoplay) {
        autoplay = initLightboxAutoplay({
            button: lightboxAutoplay,
            lightbox,
            next: () => {
                if (lightbox.classList.contains('is-zoomed')) return; // 缩放中禁止自动切图
                switchModule.next();
            },
            intervalMs: parseInt(lightboxAutoplay.dataset.autoplayMs, 10) || 0
        });
    }

    // 点击作品打开
    document.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // 链接点击（站内链接等）不触发灯箱
        const wrapper = e.target.closest('.photo-trigger, [data-lightbox-photo]');
        if (!wrapper) return;
        const img = wrapper.querySelector('img');
        if (!img) return;
        switchModule.openByImg(img);
    });

    // 键盘打开作品：焦点在作品卡上时 Enter/Space 与鼠标点击同管线——
    // 卡内链接（组照图标）不拦截、灯箱激活时由下方键盘处理接管；
    // Space 的页面滚动默认行为被拦截
    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('active')) return;
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target.closest('a')) return;
        const journalPhoto = e.target.closest('[data-lightbox-photo]');
        if (journalPhoto) {
            e.preventDefault();
            journalPhoto.click();
            return;
        }
        const card = e.target.closest('.photo-card');
        if (!card) return;
        e.preventDefault();
        const wrapper = card.querySelector('.photo-trigger');
        if (wrapper) wrapper.click();
    });

    // 关闭
    if (lightboxClose) lightboxClose.addEventListener('click', () => switchModule.close());

    // 图像分析按需加载：触发行展开、区域底部收起按钮收起
    // （初始收起态由模板类/aria 属性就位，无需 JS 初始化）
    if (analysisTrigger) {
        analysisTrigger.addEventListener('click', () => analysisControl.setOpen(true));
    }
    if (analysisCollapse) {
        analysisCollapse.addEventListener('click', () => analysisControl.setOpen(false));
    }

    // 分类/系列胶囊：点击关闭灯箱（跳转由 SPA 常规拦截处理）
    if (chipsEl) {
        chipsEl.addEventListener('click', (e) => {
            if (e.target.closest('a')) switchModule.close();
        });
    }

    // 箭头按钮（缩放下禁用切图，需先退出缩放）
    if (btnPrev) btnPrev.addEventListener('click', e => {
        e.stopPropagation();
        if (lightbox.classList.contains('is-zoomed')) return;
        switchModule.prev();
    });
    if (btnNext) btnNext.addEventListener('click', e => {
        e.stopPropagation();
        if (lightbox.classList.contains('is-zoomed')) return;
        switchModule.next();
    });

    // 键盘
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') {
            // 图表说明气泡开着时 Esc 只收气泡（再按一次才按下面顺序处理）
            if (analysisHelp.closeIfOpen()) {
                e.preventDefault();
                return;
            }
            // 缩放下 Esc 先还原图片（再按一次才退全屏/关闭）
            if (magnify && magnify.isActive()) {
                magnify.exit();
                return;
            }
            // 全屏/沉浸态下 Esc 先退出全屏（原生由 fullscreenchange 摘布局，
            // 降级模式直接摘布局），再按一次才关闭灯箱
            if (document.fullscreenElement || lightbox.classList.contains('is-fullscreen')) {
                fullscreen.exit();
                return;
            }
            switchModule.close();
        }
        if (e.key === 'ArrowLeft') {
            if (lightbox.classList.contains('is-zoomed')) return;
            if (autoplay) autoplay.stop();
            switchModule.prev();
        }
        if (e.key === 'ArrowRight') {
            if (lightbox.classList.contains('is-zoomed')) return;
            if (autoplay) autoplay.stop();
            switchModule.next();
        }
    });

    // page-transition 经 window 事件关闭灯箱（bridge 不静态 import 灯箱入口，
    // 避免把整套灯箱代码拉回核心 bundle）；keepUrl 供 SPA 导航保留 ?p=
    window.addEventListener(LIGHTBOX_CLOSE_EVENT, (e) => {
        switchModule.close({ keepUrl: e.detail?.keepUrl ?? true });
    });

    inited = true;
}

/* 从 URL 恢复灯箱（?p=照片 slug）：页面加载/SPA 跳转后由 main.js 调用——
   经文档级点击监听触发 open（initLightbox 已绑定、幂等）。
   先等筛选重启稳定（getRestartPromise），避免在旧未筛选集合上渲染/打开；
   目标不属于当前筛选集合时静默放弃。目标在视口窗口外时直接建立其所在行
   （instant），再滚入视口打开——缩放浮现动画有可见缩略图作起点；
   渲染后目标仍隐藏则放弃点击（不再静默点击隐藏目标）。 */
export async function openLightboxFromUrl() {
    const slug = new URLSearchParams(location.search).get('p');
    if (!slug) return;
    const card = document.querySelector(`.photo-card[data-slug="${CSS.escape(slug)}"]`);
    const wrapper = card ? card.querySelector('.photo-trigger') : null;
    if (!wrapper) return;

    const grid = document.getElementById('masonry-grid');
    const item = grid ? card.closest('.masonry-item') : null;
    if (grid && item) {
        // 筛选重启的 120ms 淡出窗口内不读旧集合：等当前重启稳定（连点会改等新 promise）
        let restart = getRestartPromise(grid);
        while (restart) {
            await restart;
            if (grid !== document.getElementById('masonry-grid')) return;
            restart = getRestartPromise(grid);
        }
        const planBefore = getPlanItems(grid);
        if (planBefore && !planBefore.includes(item)) return; // 已被筛选隐藏

        const img = item.querySelector('img.photo-img');
        // 视口窗口外的作品尚未渲染（is-hidden、无 src）：建立目标所在行后复核
        if (item.classList.contains('is-hidden') || !img || !img.getAttribute('src')) {
            await revealUpToItem(grid, item);
            if (grid !== document.getElementById('masonry-grid')) return;
            const planAfter = getPlanItems(grid);
            if (planAfter && !planAfter.includes(item)) return;
            if (item.classList.contains('is-hidden') || !img || !img.getAttribute('src')) return;
        }
        item.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    wrapper.click();
}
