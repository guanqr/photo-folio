/**
 * 日誌正文照片連結懸停預覽（2026-12-16）：
 * 指向站內照片的連結（render-link 鉤子改寫為 /archives/?p=slug 並帶
 * data-photo-preview 縮圖 URL）在鼠標懸停/鍵盤聚焦時顯示一張小浮窗預覽；
 * 浮窗是 body 下單例固定定位元素（pointer-events: none，不攔截點擊），
 * 首次懸停才加載縮圖；點擊連結走原 SPA 導航到歸檔頁並由 ?p= 深鏈開燈箱。
 * 事件委託 + 模塊級守衛：SPA 換頁後新連結無需重新綁定；每次頁面初始化先
 * 收起浮窗。觸屏沒有懸停，不觸發（點按直接導航）。
 * 定位避開固定頂部導航欄：上方空間不足時翻到連結下方。
 */
const SELECTOR = 'a.journal-photo-link[data-photo-preview]';
const GAP = 10; // 浮窗與連結的間距（px）
const MARGIN = 8; // 與視口邊緣的最小距離（px）
let bound = false;
let previewEl = null;
let imgEl = null;
let activeLink = null;

function ensurePreview() {
    if (previewEl) return previewEl;
    previewEl = document.createElement('div');
    previewEl.className = 'photo-link-preview';
    previewEl.setAttribute('aria-hidden', 'true');
    imgEl = document.createElement('img');
    imgEl.alt = '';
    imgEl.decoding = 'async';
    imgEl.addEventListener('load', () => {
        imgEl.classList.add('is-loaded');
        // 圖片就緒後按最終尺寸再定位一次，兜底任何加載期尺寸變化
        if (activeLink) position(activeLink);
    });
    previewEl.appendChild(imgEl);
    document.body.appendChild(previewEl);
    return previewEl;
}

function position(link) {
    const el = ensurePreview();
    const rect = link.getBoundingClientRect();
    const pr = el.getBoundingClientRect();
    // 固定頂部導航欄會遮住其下方的浮窗：安全上邊界取導航底邊 + MARGIN，
    // 上方空間不足時翻到連結下方；視口底部鉗制同樣不得越過該邊界
    const header = document.querySelector('.site-header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const minTop = Math.max(MARGIN, headerBottom + MARGIN);
    let top = rect.top - pr.height - GAP;
    if (top < minTop) top = rect.bottom + GAP;
    if (top + pr.height > window.innerHeight - MARGIN) {
        top = Math.max(minTop, window.innerHeight - pr.height - MARGIN);
    }
    let left = rect.left + rect.width / 2 - pr.width / 2;
    left = Math.max(MARGIN, Math.min(left, window.innerWidth - pr.width - MARGIN));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
}

function show(link) {
    if (activeLink === link) return;
    activeLink = link;
    const el = ensurePreview();
    const src = link.dataset.photoPreview;
    if (src && imgEl.dataset.src !== src) {
        imgEl.classList.remove('is-loaded');
        imgEl.dataset.src = src;
        // 用 data-preview 寬高立即鎖定比例：換圖時舊圖的 intrinsic ratio 在此之前仍
        // 生效，若靠 height:auto 量浮窗高度會拿到舊圖比例 → 首次懸停位置偏移很遠
        // （第二次新圖已加載才正常）；顯式 aspect-ratio 與加載狀態無關
        if (link.dataset.previewWidth && link.dataset.previewHeight) {
            imgEl.width = Number(link.dataset.previewWidth);
            imgEl.height = Number(link.dataset.previewHeight);
            imgEl.style.aspectRatio = `${link.dataset.previewWidth} / ${link.dataset.previewHeight}`;
        } else {
            imgEl.style.removeProperty('aspect-ratio');
        }
        imgEl.src = src;
        if (imgEl.complete && imgEl.naturalWidth) imgEl.classList.add('is-loaded');
    }
    // 先可见再量尺寸：visibility/opacity 不影响布局，width/height 属性已预留比例
    el.classList.add('is-visible');
    position(link);
}

function hide() {
    activeLink = null;
    if (previewEl) previewEl.classList.remove('is-visible');
}

export function initPhotoLinkPreview() {
    hide();
    if (bound) return;
    bound = true;

    document.addEventListener('pointerover', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const link = e.target.closest?.(SELECTOR);
        if (link) show(link);
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const link = e.target.closest?.(SELECTOR);
        if (!link) return;
        if (e.relatedTarget?.closest?.(SELECTOR)) return;
        hide();
    }, { passive: true });

    document.addEventListener('focusin', (e) => {
        const link = e.target.closest?.(SELECTOR);
        if (link) show(link);
    });

    document.addEventListener('focusout', (e) => {
        if (e.target.closest?.(SELECTOR)) hide();
    });

    // 滚动/缩放后链接位置已变，直接收起浮窗（下次悬停重新定位）
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    window.addEventListener('resize', hide, { passive: true });
}
