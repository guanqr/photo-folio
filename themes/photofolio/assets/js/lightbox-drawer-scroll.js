/**
 * 燈箱抽屜內容回滾動畫（2026-12-26 自 lightbox-drawer.js 拆出）
 *
 * 內容溢出恆為 hidden、無原生平滑滾動——rAF 逐幀驅動 scrollTop；
 * CSS ease（cubic-bezier(0.25, 0.1, 0.25, 1)）的 y 值以牛頓迭代求解，
 * 與抽屜收起過渡同曲線，保證內容回滾與抽屜合攏兩條動畫鎖步。
 * 中斷即完成到目標：回滾期間「展開程度 < 1 時 scrollTop 必為 0」的
 * 虛擬位置不變量被新輸入打斷後必須立即復原，否則滾動模型錯位。
 */
export function createScrollAnimator(el) {
    let raf = null;
    let target = 0;

    // CSS ease 的 y 值求解（牛頓迭代）
    function cssEaseY(t) {
        const [x1, y1, x2, y2] = [0.25, 0.1, 0.25, 1];
        let s = t;
        for (let i = 0; i < 6; i++) {
            const inv = 1 - s;
            const x = 3 * inv * inv * s * x1 + 3 * inv * s * s * x2 + s * s * s;
            const dx = 3 * inv * inv * x1 + 6 * inv * s * (x2 - x1) + 3 * s * s * (1 - x2);
            if (Math.abs(dx) < 1e-6) break;
            s -= (x - t) / dx;
        }
        const inv = 1 - s;
        return 3 * inv * inv * s * y1 + 3 * inv * s * s * y2 + s * s * s;
    }

    function cancel() {
        if (raf !== null) {
            cancelAnimationFrame(raf);
            raf = null;
            el.scrollTop = target;
        }
        // 同時取消在途的原生平滑滾動：以當前 scrollTop 的 auto 滾動落位，
        // 用戶滾輪/拖動/點擊接管時不被殘餘平滑動畫繼續拖動
        el.scrollTo({ top: el.scrollTop, behavior: 'auto' });
    }

    function animate(to, duration) {
        cancel();
        const from = el.scrollTop;
        if (from === to || duration <= 0) {
            el.scrollTop = to;
            return;
        }
        target = to;
        const start = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            el.scrollTop = from + (to - from) * cssEaseY(t);
            raf = t < 1 ? requestAnimationFrame(step) : null;
        };
        raf = requestAnimationFrame(step);
    }

    return { animate, cancel };
}

/**
 * 燈箱窄屏詳情自定義滾動條（2026-12-26 自 lightbox-drawer.js 拆出）
 *
 * 軌道高度對齊詳情可視區，滑塊按 scrollTop 比例移動；桌面由原生常顯滾動條
 * 負責（CSS 隱藏本覆蓋層）。點擊軌道跳到對應位置，按住滑塊拖動滾動；
 * 獨立處理指針事件（stopPropagation），不觸發抽屜拖拽/頁面選擇。
 */
export function createLightboxScrollbar({
    panel, panelDetails, scrollbarEl, scrollbarThumb,
    isAvailable, isInputHeld, onBeforeDrag, onUpdateArrow
}) {
    let drag = null;

    function update() {
        if (!scrollbarEl || !scrollbarThumb) return;
        if (!isAvailable()) {
            scrollbarEl.hidden = true;
            return;
        }
        const viewH = panelDetails.clientHeight;
        const contentH = panelDetails.scrollHeight;
        const overflow = contentH - viewH;
        if (viewH <= 0 || overflow <= 1) {
            scrollbarEl.hidden = true;
            return;
        }
        const panelRect = panel.getBoundingClientRect();
        const detailsRect = panelDetails.getBoundingClientRect();
        const trackTop = Math.max(0, detailsRect.top - panelRect.top);
        const thumbH = Math.min(viewH, Math.max((viewH * viewH) / contentH, 20));
        const maxThumbTop = viewH - thumbH;
        const thumbTop = (panelDetails.scrollTop / overflow) * maxThumbTop;
        scrollbarEl.hidden = false;
        scrollbarEl.style.top = `${trackTop}px`;
        scrollbarEl.style.height = `${viewH}px`;
        scrollbarThumb.style.height = `${thumbH}px`;
        scrollbarThumb.style.transform = `translateY(${thumbTop}px)`;
    }

    function scrollToPointer(clientY) {
        if (!drag || !scrollbarEl || !scrollbarThumb) return;
        const rect = scrollbarEl.getBoundingClientRect();
        const thumbH = scrollbarThumb.getBoundingClientRect().height;
        const maxThumbTop = rect.height - thumbH;
        const maxScroll = panelDetails.scrollHeight - panelDetails.clientHeight;
        if (maxThumbTop <= 0 || maxScroll <= 0) return;
        const thumbTop = Math.min(
            Math.max(clientY - rect.top - drag.grabOffset, 0),
            maxThumbTop
        );
        panelDetails.scrollTop = (thumbTop / maxThumbTop) * maxScroll;
        onUpdateArrow();
    }

    if (scrollbarEl && scrollbarThumb) {
        scrollbarEl.addEventListener('pointerdown', (e) => {
            if (!isAvailable()) return;
            if (isInputHeld()) return; // 分析收起編排期間掛起輸入
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            // stopPropagation 會跳過 lightbox 級 pointerdown；自行取消在途平滑滾底
            if (onBeforeDrag) onBeforeDrag();
            e.preventDefault();
            e.stopPropagation();
            const thumbRect = scrollbarThumb.getBoundingClientRect();
            const onThumb = e.target === scrollbarThumb;
            drag = {
                pointerId: e.pointerId,
                grabOffset: onThumb ? e.clientY - thumbRect.top : thumbRect.height / 2
            };
            if (!onThumb) scrollToPointer(e.clientY); // 軌道點擊：滑塊中心跳到點擊處
            try { scrollbarEl.setPointerCapture(e.pointerId); } catch (err) { /* 指針已釋放/合成事件 */ }
        });
        scrollbarEl.addEventListener('pointermove', (e) => {
            if (!drag || e.pointerId !== drag.pointerId) return;
            e.preventDefault();
            e.stopPropagation();
            scrollToPointer(e.clientY);
        });
        const endDrag = (e) => {
            if (!drag || (e && e.pointerId !== drag.pointerId)) return;
            drag = null;
            if (scrollbarEl.hasPointerCapture(e.pointerId)) {
                scrollbarEl.releasePointerCapture(e.pointerId);
            }
            onUpdateArrow();
        };
        scrollbarEl.addEventListener('pointerup', endDrag);
        scrollbarEl.addEventListener('pointercancel', endDrag);
    }

    return { update };
}
