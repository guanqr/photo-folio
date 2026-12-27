/**
 * 燈箱可折疊區塊共用控制（觀鳥圖鑑 / 日誌引用，2026-12-26 自兩模組收斂）
 *
 * - 管理區塊存在性（slot is-present）、開合狀態（is-open / aria / inert）、
 *   收起時焦點移出與歸還、窄屏滾動錨定、桌面居中補償與收尾定時器
 * - 塊存在性交給 slot 內層 grid 過渡（見 _lightbox-bird.scss）：塊本身不用
 *   hidden 切換，否則 display:none 無法做高度過渡
 * - 開合狀態跨切圖保持，關閉燈箱時由 reset 靜默復位為收起（與圖像分析一致）
 */
import { anchorWhile, prefersReducedMotion } from './utils.js';
import { createPanelCenterCompensation } from './lightbox-panel-compensation.js';

// 窄屏開合錨定時長：展開 650ms / 收起 450ms（與 grid-row 過渡對齊）
const OPEN_ANCHOR_MS = 650;
const CLOSE_ANCHOR_MS = 450;
// 桌面收起的懸掛定時（0.4s 收起過渡 + 50ms 餘量）
const CLOSE_FINISH_MS = 450;

export function createLightboxCollapsible({
    block, trigger, body, slotEl, collapseBtn, fallbackFocus,
    panel, panelDetails, caption, chipsEl, drawer,
    slideTransition = 'var(--transition-reveal-quick)'
}) {
    const scrollContainer = panelDetails || body.closest('.lightbox-panel-scroll');
    const panelEl = panel || (scrollContainer && scrollContainer.closest('.lightbox-panel'));
    // 收起居中補償與圖像分析共用（見 lightbox-panel-compensation.js）；圖鑑 body/slot
    // 收起用 --transition-reveal-quick（0.4s），下滑同長、收尾定時器同步對齊
    //（2026-11-10 審查 #29）
    const centerComp = createPanelCenterCompensation({
        panel: panelEl, panelDetails: scrollContainer, caption, chipsEl, drawer,
        slideTransition
    });

    block.hidden = false;
    block.inert = true;
    block.setAttribute('aria-hidden', 'true');

    let open = false;
    let closedSlotHeight = 0; // 收起補償用：收起時 slot 的完整佔位（含外邊距）
    let anchorCancel = null;
    let fitFreezeTimer = null;

    const clearFitFreeze = () => {
        if (fitFreezeTimer !== null) {
            clearTimeout(fitFreezeTimer);
            fitFreezeTimer = null;
        }
    };

    // 切圖/重置前作廢收起：清定時器與補償 transform；凍結/輸入掛起/
    // 頂對齊由 panel-comp 的引用計數釋放，不在此直接清零（2026-11-10 #20）
    const cancelCenterComp = () => {
        clearFitFreeze();
        centerComp.cancel();
    };

    // 收起補償需要精確的最終 slot 佔位：快取值可能因字體加載/佈局模式與實際
    // 收起時不同，預測偏大時下滑會過頭、再由末尾殘餘補償向上修正（觀感回彈）。
    // 在點擊收起的同一任務內臨時切到關閉態測量：禁過渡、恢復 scrollTop，
    // 測量過程不繪製，用戶看不到中間態
    const measureClosedSlotHeight = () => {
        if (!slotEl) return closedSlotHeight;
        if (!block.classList.contains('is-open')) return slotEl.offsetHeight;
        const prevScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        const targets = [block, body, trigger];
        const prevTransitions = targets.map((el) => el.style.transition);
        targets.forEach((el) => { el.style.transition = 'none'; });
        block.classList.remove('is-open');
        void block.offsetHeight; // 強制佈局：關閉態
        const height = slotEl.offsetHeight;
        block.classList.add('is-open');
        if (scrollContainer) scrollContainer.scrollTop = prevScrollTop;
        void block.offsetHeight; // 恢復開啟態
        targets.forEach((el, i) => { el.style.transition = prevTransitions[i]; });
        return height || closedSlotHeight;
    };

    const syncOpen = () => {
        block.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        body.setAttribute('aria-hidden', open ? 'false' : 'true');
        body.inert = !open;
    };

    // 有/無資料只切換 slot 的 is-present（內層 0fr↔1fr + opacity 過渡）；
    // 隱藏態用 inert/aria-hidden，保留佈局以便高度過渡
    const setPresent = (present) => {
        if (slotEl) slotEl.classList.toggle('is-present', present);
        block.inert = !present;
        block.setAttribute('aria-hidden', present ? 'false' : 'true');
    };

    const cancelAnchor = () => {
        if (anchorCancel) {
            anchorCancel();
            anchorCancel = null;
        }
    };

    const setOpen = (next) => {
        if (open === next) return;
        // 窄屏：開合期間把當前按鈕（展開=觸發行、收起=底部收起按鈕）錨定在
        // 屏幕位置；滾到上/下盡頭時 anchorWhile 自動停止，讓內容整體移動
        if (scrollContainer && drawer && !drawer.fitApplicable()) {
            cancelAnchor();
            anchorCancel = anchorWhile(
                next ? trigger : body,
                scrollContainer,
                next ? OPEN_ANCHOR_MS : CLOSE_ANCHOR_MS,
                next ? 'top' : 'bottom'
            );
        }
        // 桌面：展開按實際高度逐幀重判 is-fit（內容超高時及時切為可滾動，
        // 避免凍結居中把標題裁出視口）；收起凍結 is-fit 並做居中下滑，
        // 過渡結束翻轉 is-fit、殘餘補償——與圖像分析共用 helper
        if (drawer && drawer.fitApplicable() && panelEl && scrollContainer) {
            clearFitFreeze();
            if (next) {
                centerComp.cancel(); // 釋放本側收起凍結（引用計數）
                drawer.cancelScroll();
            } else if (!prefersReducedMotion()) {
                // 頂對齊 + 凍結/輸入掛起由 centerComp.begin 的引用計數接管
                //（多個收起並行時只有最後一個結束才釋放，2026-11-10 #20）
                scrollContainer.classList.add('no-margin-center');
                const currentSlotH = slotEl ? slotEl.offsetHeight : 0;
                const finalDetailsH = scrollContainer.scrollHeight - currentSlotH + measureClosedSlotHeight();
                centerComp.begin(finalDetailsH);
                // 0.4s 收起過渡 + 50ms 餘量（與 slideTransition 同長，不再等 650ms
                // 造成「先滑到位再停一拍」的兩段式，2026-11-10 審查 #29）
                fitFreezeTimer = setTimeout(() => {
                    fitFreezeTimer = null;
                    centerComp.finish();
                }, CLOSE_FINISH_MS);
            }
        }
        const focusInBody = !next && body.contains(document.activeElement);
        open = next;
        // 收起時將焦點交回觸發行（inert 生效前先移出，避免落回 body）
        syncOpen();
        if (focusInBody) {
            if (trigger && typeof trigger.focus === 'function') trigger.focus({ preventScroll: true });
            else if (fallbackFocus) fallbackFocus.focus({ preventScroll: true });
        }
        if (drawer) {
            drawer.remeasure(); // 窄屏：內容高度變化後重測抽屜高度
            drawer.refresh(); // 箭頭方向補判（高度過渡本身無滾動事件）
        }
    };

    trigger.addEventListener('click', () => setOpen(!open));
    if (collapseBtn) collapseBtn.addEventListener('click', () => setOpen(false));

    return {
        setPresent,
        syncOpen,
        cancelAnchor,
        cancelCenterComp,
        // 塊可見且收起時緩存 slot 佔位（供收起補償的組高預測）
        rememberClosedSlotHeight() {
            if (!open && slotEl) closedSlotHeight = slotEl.offsetHeight;
        },
        // 無資料/非目標照片：隱藏區塊並把聚焦節點交回常顯的關閉按鈕
        hide(focusInBlock) {
            setPresent(false);
            cancelAnchor();
            if (focusInBlock && fallbackFocus) fallbackFocus.focus({ preventScroll: true });
        },
        // 關閉燈箱靜默復位（下次打開默認收起，與圖像分析一致）
        reset() {
            open = false;
            setPresent(false);
            cancelAnchor();
            cancelCenterComp();
            syncOpen();
        }
    };
}
