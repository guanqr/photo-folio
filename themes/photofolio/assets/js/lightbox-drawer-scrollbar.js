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
