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
import { createLightboxCollapsible } from './lightbox-collapsible.js';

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

    const collapsible = createLightboxCollapsible({
        block, trigger, body, slotEl, collapseBtn, fallbackFocus,
        panel, panelDetails, caption, chipsEl, drawer
    });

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
            collapsible.hide(focusInBlock);
            return;
        }

        collapsible.setPresent(true);
        collapsible.rememberClosedSlotHeight();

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
        collapsible.syncOpen();

        if (focusInBlock && focusedIndex >= 0) {
            const links = list.querySelectorAll('a');
            const target = links.length
                ? links[Math.min(focusedIndex, links.length - 1)]
                : (collapseBtn || fallbackFocus || trigger);
            if (target) target.focus({ preventScroll: true });
        }
    }

    return {
        render,
        cancelAnchor: collapsible.cancelAnchor,
        cancelCenterComp: collapsible.cancelCenterComp,
        reset: collapsible.reset
    };
}
