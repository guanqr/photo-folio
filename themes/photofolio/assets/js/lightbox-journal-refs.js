/**
 * 灯箱「日誌引用」列表（独立模块；集成见 lightbox.js）
 *
 * - 数据：journal/photo-links.html 生成「照片 slug → 日誌条目数组」
 *   （url/title/date/dateText），嵌入灯箱壳 JSON；同一照片可被多篇日誌引用
 *   （旅行日记、摄影经验复盘等），同一篇日誌内重复引用已由构建期去重
 * - 该照片被引用时显示详情区末尾折叠区；默认收起，展开后列出全部文章链接
 * - 开合状态跨切图保持、关闭灯箱复位（与图像分析/觀鳥圖鑑一致）
 * - 复用觀鳥圖鑑的 grid 0fr↔1fr 过渡、窄屏抽屉重测与桌面收起居中补偿
 *   （2026-12-07）
 */
import { anchorWhile, prefersReducedMotion } from './utils.js';
import { createPanelCenterCompensation } from './lightbox-panel-compensation.js';

export function initLightboxJournalRefs({
    block, trigger, body, list, collapseBtn, slotEl, fallbackFocus,
    panel, panelDetails, caption, chipsEl, drawer
}) {
    if (!block || !trigger || !body || !list) {
        return { render() {}, reset() {}, cancelAnchor() {}, cancelCenterComp() {} };
    }

    const dataEl = document.getElementById('journal-photo-links');
    const refs = (() => {
        try {
            const parsed = dataEl ? JSON.parse(dataEl.textContent || '{}') : {};
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (err) {
            console.warn('[lightbox] journal links parse failed:', err);
            return {};
        }
    })();

    const scrollContainer = panelDetails || body.closest('.lightbox-panel-details');
    const panelEl = panel || (scrollContainer && scrollContainer.closest('.lightbox-panel'));
    const centerComp = createPanelCenterCompensation({
        panel: panelEl, panelDetails: scrollContainer, caption, chipsEl, drawer,
        slideTransition: 'var(--transition-reveal-quick)'
    });

    // 块存在性交给 slot 内层 grid 过渡（同觀鳥圖鑑）：块本身不用 hidden 切换，
    // 否则 display:none 无法做高度过渡
    block.hidden = false;
    block.inert = true;
    block.setAttribute('aria-hidden', 'true');

    let open = false;
    let closedSlotHeight = 0;
    let anchorCancel = null;
    let fitFreezeTimer = null;

    const clearFitFreeze = () => {
        if (fitFreezeTimer !== null) {
            clearTimeout(fitFreezeTimer);
            fitFreezeTimer = null;
        }
    };

    // 切图/重置前作废收起：清定时器与补偿 transform；冻结/输入挂起/顶对齐
    // 由 panel-comp 的引用计数释放
    const cancelCenterComp = () => {
        clearFitFreeze();
        centerComp.cancel();
    };

    // 收起补偿需要准确的最终 slot 占位：点击收起的同一任务内临时切到关闭态
    // 测量（禁过渡、恢复 scrollTop，不绘制中间态），预测偏大时下滑会过头
    const measureClosedSlotHeight = () => {
        if (!slotEl) return closedSlotHeight;
        if (!block.classList.contains('is-open')) return slotEl.offsetHeight;
        const prevScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
        const targets = [block, body, trigger];
        const prevTransitions = targets.map((el) => el.style.transition);
        targets.forEach((el) => { el.style.transition = 'none'; });
        block.classList.remove('is-open');
        void block.offsetHeight; // 强制布局：关闭态
        const height = slotEl.offsetHeight;
        block.classList.add('is-open');
        if (scrollContainer) scrollContainer.scrollTop = prevScrollTop;
        void block.offsetHeight; // 恢复开启态
        targets.forEach((el, i) => { el.style.transition = prevTransitions[i]; });
        return height || closedSlotHeight;
    };

    const syncOpen = () => {
        block.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        body.setAttribute('aria-hidden', open ? 'false' : 'true');
        body.inert = !open;
    };

    // 有/无引用只切换 slot 的 is-present（内层 0fr↔1fr + opacity 过渡）；
    // 隐藏态用 inert/aria-hidden，保留布局以便高度过渡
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
        // 窄屏：开合期间把当前按钮（展开=触发行、收起=底部收起按钮）锚定在
        // 屏幕位置；滚到上/下尽头时 anchorWhile 自动停止
        if (scrollContainer && drawer && !drawer.fitApplicable()) {
            cancelAnchor();
            anchorCancel = anchorWhile(next ? trigger : body, scrollContainer, next ? 650 : 450, next ? 'top' : 'bottom');
        }
        // 桌面：展开按实际高度逐帧重判 is-fit；收起冻结 is-fit 并做居中下滑，
        // 与图像分析/觀鳥圖鑑共用 helper
        if (drawer && drawer.fitApplicable() && panelEl && scrollContainer) {
            clearFitFreeze();
            if (next) {
                centerComp.cancel();
                drawer.cancelScroll();
            } else {
                if (scrollContainer) scrollContainer.classList.add('no-margin-center');
                const currentSlotH = slotEl ? slotEl.offsetHeight : 0;
                const finalDetailsH = scrollContainer
                    ? scrollContainer.scrollHeight - currentSlotH + measureClosedSlotHeight()
                    : 0;
                if (!prefersReducedMotion()) centerComp.begin(finalDetailsH);
                fitFreezeTimer = setTimeout(() => {
                    fitFreezeTimer = null;
                    centerComp.finish();
                }, prefersReducedMotion() ? 0 : 450);
            }
        }
        open = next;
        // 收起时显式移出子树焦点：inert 生效前焦点可能仍在文章链接上
        if (!open && body.contains(document.activeElement)) document.activeElement.blur();
        syncOpen();
        if (drawer) {
            drawer.remeasure();
            drawer.refresh();
        }
    };

    function render(photo) {
        const slug = photo ? (photo.slug || '') : '';
        const items = slug && Array.isArray(refs[slug]) ? refs[slug] : [];
        const activeEl = document.activeElement;
        const focusInBlock = !!(block && activeEl && block.contains(activeEl));
        let focusedIndex = -1;
        if (focusInBlock) {
            focusedIndex = Array.from(list.querySelectorAll('a')).indexOf(activeEl);
        }

        if (!items.length) {
            setPresent(false);
            cancelAnchor();
            // 聚焦节点随块隐藏时焦点会落回 body：交给常显的关闭按钮承接
            if (focusInBlock && fallbackFocus) fallbackFocus.focus({ preventScroll: true });
            return;
        }

        setPresent(true);
        // 收起补偿的最终组高需要 slot 收起时的占位（含触发行外边距）；
        // 块可见且收起时缓存（首次显示即处于收起态）
        if (!open && slotEl) closedSlotHeight = slotEl.offsetHeight;

        // 每次切图重建列表：标题/日期/链接全部来自构建期数据，JS 不拼展示文案
        list.replaceChildren();
        const frag = document.createDocumentFragment();
        items.forEach((item) => {
            if (!item || !item.url) return;
            const li = document.createElement('li');
            li.className = 'lightbox-journal-refs-item';
            const link = document.createElement('a');
            link.className = 'lightbox-journal-refs-link';
            link.href = item.url;
            const title = document.createElement('span');
            title.className = 'lightbox-journal-refs-title';
            title.textContent = item.title || '';
            const time = document.createElement('time');
            time.className = 'lightbox-journal-refs-date';
            if (item.date) time.dateTime = item.date;
            time.textContent = item.dateText || item.date || '';
            link.append(title, time);
            li.append(link);
            frag.append(li);
        });
        list.append(frag);

        // 开合状态跨切图保持；块刚被显示时同步一次 aria/inert
        syncOpen();

        if (focusInBlock && focusedIndex >= 0) {
            const links = list.querySelectorAll('a');
            const target = links.length
                ? links[Math.min(focusedIndex, links.length - 1)]
                : (collapseBtn || fallbackFocus || trigger);
            if (target) target.focus({ preventScroll: true });
        }
    }

    trigger.addEventListener('click', () => setOpen(!open));
    if (collapseBtn) collapseBtn.addEventListener('click', () => setOpen(false));

    return {
        render,
        cancelAnchor,
        cancelCenterComp,
        // 关闭灯箱静默复位（下次打开默认收起，与图像分析/觀鳥圖鑑一致）
        reset() {
            open = false;
            setPresent(false);
            cancelAnchor();
            cancelCenterComp();
            syncOpen();
        }
    };
}
