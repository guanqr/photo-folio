/**
 * Waline 懸浮評論面板（2026-12-17）：
 * 只在具體分類頁 / 具體系列頁 / 日誌文章頁 / 友鏈頁等渲染 .comments-root（partial
 * components/comments.html）；點擊懸浮按鈕打開右側抽屜，首次打開才動態注入
 * Waline CSS 並 import @waline/client@3 初始化（惰性加載，無評論頁零請求；
 * 先等 CSS load 再初始化內容，避免未套樣式的首幀散亂）。
 * 配置由頁面內嵌 #waline-config JSON 提供；Waline 的 path 取當前 location.pathname，
 * 跟隨 SPA 換頁在 initPageModules 重新初始化：每次初始化先 destroy 舊實例、
 * 關閉面板並釋放滾動鎖。關閉面板保留實例，同頁再次打開不重複初始化。
 * 面板/遮罩 z-index 低於燈箱（--z-comments 1010 < --z-lightbox 9999），
 * 燈箱打開時不會被評論面板遮住。
 */
const WALINE_CSS_ID = 'waline-css';
const WALINE_CSS_URL = 'https://unpkg.com/@waline/client@3/dist/waline.css';
const WALINE_JS_URL = 'https://unpkg.com/@waline/client@3/dist/waline.js';

let bound = false;
let root = null;
let panel = null;
let toggleBtn = null;
let backdrop = null;
let closeBtn = null;
let loadingEl = null;
let loadingTextEl = null;
let walineInstance = null;
let open = false;
let loading = false;
let loadToken = 0;
let scriptPromise = null;
let cssPromise = null;
let inertedNodes = [];

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function setBackgroundInert(active) {
    if (active) {
        const nodes = [
            ...document.querySelectorAll('.skip-link, .site-header, #main-content > :not(.comments-root), .site-footer, #back-to-top')
        ].filter((el) => el && !el.inert);
        inertedNodes = nodes;
        nodes.forEach((el) => { el.inert = true; });
        return;
    }
    inertedNodes.forEach((el) => { el.inert = false; });
    inertedNodes = [];
}

function loadWalineScript() {
    if (!scriptPromise) {
        scriptPromise = import(WALINE_JS_URL).catch((err) => {
            scriptPromise = null; // 失敗後允許下次打開重試
            throw err;
        });
    }
    return scriptPromise;
}

// 注入並等待 Waline 樣式表載入（load/error）：內容必須等 CSS 就緒後才初始化，
// 否則首幀會以默認樣式渲染造成散亂佈局（2026-12-19）
function ensureWalineCss() {
    if (cssPromise) return cssPromise;
    let link = document.getElementById(WALINE_CSS_ID);
    if (link && link.sheet) return Promise.resolve();
    if (!link) {
        link = document.createElement('link');
        link.id = WALINE_CSS_ID;
        link.rel = 'stylesheet';
        link.href = WALINE_CSS_URL;
    }
    cssPromise = new Promise((resolve, reject) => {
        link.addEventListener('load', () => resolve(), { once: true });
        link.addEventListener('error', () => {
            cssPromise = null; // 失敗移除並允許下次打開重試
            link.remove();
            reject(new Error('Waline CSS load failed'));
        }, { once: true });
    });
    if (!link.isConnected) document.head.appendChild(link);
    return cssPromise;
}

function readConfig() {
    const el = root ? root.querySelector('#waline-config') : null;
    if (!el) return null;
    try {
        return JSON.parse(el.textContent || '{}') || null;
    } catch (err) {
        console.warn('[comments] waline config parse failed:', err);
        return null;
    }
}

function setLoadingMessage(text, isError = false) {
    if (!loadingEl) return;
    loadingEl.classList.toggle('is-error', isError);
    if (loadingTextEl) loadingTextEl.textContent = text || '';
    loadingEl.hidden = false;
}

function showLoadError() {
    if (!loadingEl) return;
    setLoadingMessage(loadingEl.dataset.error || '', true);
}

function ensureWaline() {
    if (walineInstance || loading) return;
    const config = readConfig();
    const mount = root ? root.querySelector('#waline') : null;
    if (!config || !mount) return;
    loading = true;
    const token = ++loadToken;
    if (loadingEl) {
        setLoadingMessage(loadingEl.dataset.loading || '');
    }
    ensureWalineCss()
        .then(() => loadWalineScript())
        .then(({ init }) => {
            if (token !== loadToken || !root || !root.isConnected) return;
            walineInstance = init({
                el: mount,
                serverURL: config.serverURL,
                lang: config.lang,
                locale: config.locale,
                emoji: config.emoji,
                dark: 'html[data-theme="dark"]',
                commentSorting: config.commentSorting,
                meta: config.meta,
                requiredMeta: config.requiredMeta,
                login: config.login,
                pageSize: config.pageSize,
                imageUploader: config.imageUploader,
                highlighter: config.highlighter,
                search: config.search,
                copyright: config.copyright,
                path: location.pathname
            });
            if (loadingEl) loadingEl.hidden = true;
        })
        .catch((err) => {
            if (token !== loadToken) return;
            console.error('[comments] waline load failed:', err);
            showLoadError();
        })
        .finally(() => {
            if (token === loadToken) loading = false;
        });
}

function openPanel() {
    if (open || !root) return;
    open = true;
    root.classList.add('is-open');
    panel.removeAttribute('inert');
    panel.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('comments-open');
    setBackgroundInert(true);
    // 面板 visibility 过渡提交后再聚焦（同步 focus 会被尚未可见的样式忽略）
    requestAnimationFrame(() => {
        if (open && closeBtn) closeBtn.focus({ preventScroll: true });
    });
    ensureWaline();
}

function closePanel(restoreFocus = true) {
    if (!open || !root) return;
    // inert 的 focus-fixup 会先把焦点移回 body，必须先捕获再设 inert
    const focusInside = restoreFocus && panel.contains(document.activeElement);
    open = false;
    root.classList.remove('is-open');
    panel.setAttribute('inert', '');
    panel.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('comments-open');
    setBackgroundInert(false);
    if (focusInside) toggleBtn.focus({ preventScroll: true });
}

function onKeydown(e) {
    if (!open) return;
    if (e.key === 'Escape') {
        e.preventDefault();
        closePanel();
        return;
    }
    if (e.key !== 'Tab' || !panel) return;
    const focusable = [...panel.querySelectorAll(FOCUSABLE_SELECTOR)]
        .filter((el) => !el.hidden && el.getClientRects().length > 0);
    if (!focusable.length) {
        e.preventDefault();
        return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
    }
}

function resetComments() {
    loadToken++;
    loading = false;
    if (walineInstance && typeof walineInstance.destroy === 'function') {
        try { walineInstance.destroy(); } catch (err) { /* ignore */ }
    }
    walineInstance = null;
    setBackgroundInert(false);
    if (root) {
        root.classList.remove('is-open');
        if (panel) {
            panel.setAttribute('inert', '');
            panel.setAttribute('aria-hidden', 'true');
        }
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }
    document.documentElement.classList.remove('comments-open');
    open = false;
    root = null;
    panel = null;
    toggleBtn = null;
    backdrop = null;
    closeBtn = null;
    loadingEl = null;
    loadingTextEl = null;
}

export function initComments() {
    // 每次頁面切換（含 SPA）先清理上一頁的 Waline 實例與開合狀態
    resetComments();
    if (!bound) {
        bound = true;
        document.addEventListener('keydown', onKeydown);
    }
    const nextRoot = document.querySelector('.comments-root');
    if (!nextRoot) return;
    root = nextRoot;
    panel = root.querySelector('#comments-panel');
    toggleBtn = root.querySelector('#comments-toggle');
    backdrop = root.querySelector('#comments-backdrop');
    closeBtn = root.querySelector('#comments-close');
    loadingEl = root.querySelector('#comments-loading');
    loadingTextEl = root.querySelector('#comments-loading .comments-loading-text');
    if (!panel || !toggleBtn) {
        resetComments();
        return;
    }
    toggleBtn.addEventListener('click', openPanel);
    if (backdrop) backdrop.addEventListener('click', () => closePanel());
    if (closeBtn) closeBtn.addEventListener('click', () => closePanel());
}
