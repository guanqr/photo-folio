/**
 * 灯箱「觀鳥圖鑑」（独立模块；集成见 lightbox.js）
 *
 * - 数据：灯箱壳内嵌 data/birds.toml 的 JSON（id → 物种资料），照片带
 *   species 时才显示；切到非鸟照片隐藏，块的展开状态跨切图保持
 * - 默认收起、点击触发行展开目→科→屬分类（种拉丁名位于标题下方）、
 *   分布/棲息/習性/資料來源；
 *   开合用 grid 0fr↔1fr 过渡（无需测量高度），标签与格式串全部来自模板
 *   i18n（data-format 哨兵），本模块只替换数据
 * - slot（lightbox-bird-slot）恒存在于详情区，块隐藏时 slot 高度 0；其后为
 *   日誌引用 slot，详情区末子块仍是恒存在的尾 slot，因此「末子块 auto 边距」
 *   居中规则无需改动
 * - 关闭灯箱静默复位为收起（同图像分析），开合时刷新窄屏抽屉高度/箭头
 */
import { createLightboxCollapsible } from './lightbox-collapsible.js';

export function initLightboxBird({
    block, trigger, body, nameEl, sourceList, drawer, fallbackFocus,
    panel, panelDetails, caption, chipsEl
}) {
    if (!block || !trigger || !body) return { render() {}, reset() {}, cancelAnchor() {}, cancelCenterComp() {} };

    const dataEl = document.getElementById('lightbox-birds-data');
    const birds = new Map();
    try {
        const list = dataEl ? JSON.parse(dataEl.textContent || '[]') : [];
        if (Array.isArray(list)) {
            list.forEach((bird) => {
                if (bird && bird.id) birds.set(bird.id, bird);
            });
        }
    } catch (err) {
        console.warn('[lightbox] bird data parse failed:', err);
    }

    const rankEls = Array.from(body.querySelectorAll('[data-rank]'));
    const fieldEls = Array.from(body.querySelectorAll('[data-field]'));
    const contentEl = document.getElementById('lightbox-bird-content');
    const missingEl = document.getElementById('lightbox-bird-missing');
    const statusEl = document.getElementById('lightbox-bird-status');
    const latinEl = document.getElementById('lightbox-bird-latin');
    // 等级文案由模板从 bird-registry 的等级清单生成，JS 不再硬编码等级名单
    const labels = (() => {
        try {
            return JSON.parse((statusEl && statusEl.dataset.labels) || '{}') || {};
        } catch (err) {
            console.warn('[lightbox] bird labels parse failed:', err);
            return {};
        }
    })();
    const collapseBtn = document.getElementById('lightbox-bird-collapse');
    const slotEl = document.getElementById('lightbox-bird-slot');
    const collapsible = createLightboxCollapsible({
        block, trigger, body, slotEl, collapseBtn, fallbackFocus,
        panel, panelDetails, caption, chipsEl, drawer
    });
    let renderedId = null; // 已构建資料來源链接的鸟种 id（同一鸟种不重建）

    const rankValues = (bird) => ({
        order: { NAME: bird.order || '', LATIN: bird.order_latin || '' },
        family: { NAME: bird.family || '', LATIN: bird.family_latin || '' },
        genus: { NAME: bird.genus || '', LATIN: bird.genus_latin || '' }
    });

    // 分类行按 i18n 格式串占位符切分：中文用文本节点，拉丁学名包 <em> 斜体
    // （直接 textContent 会丢失格式串结构，拉丁部分只能继承正体，2026-12-17）
    const renderRank = (el, value) => {
        el.replaceChildren();
        if (!value) return;
        (el.dataset.format || '').split(/(%NAME%|%LATIN%)/).forEach((token) => {
            if (!token) return;
            if (token === '%NAME%') {
                el.append(document.createTextNode(value.NAME || ''));
            } else if (token === '%LATIN%') {
                if (!value.LATIN) return;
                const latin = document.createElement('em');
                latin.className = 'lightbox-bird-rank-latin';
                latin.textContent = value.LATIN;
                el.append(latin);
            } else {
                el.append(document.createTextNode(token));
            }
        });
    };

    function render(photo) {
        const id = photo ? (photo.species || '') : '';
        const bird = id ? birds.get(id) : null;
        // 焦点在資料來源链接上切图：记录原索引，重建后原位恢复。此前每次切图
        // 无条件 replaceChildren 重建链接，同鸟种连切也会删除聚焦节点、焦点
        // 落回 body，下一 Tab 从对话框顶部重来（2026-11-03 审查修复）
        const activeEl = document.activeElement;
        const focusInBlock = !!(block && activeEl && block.contains(activeEl));
        const focusedSourceIndex = focusInBlock && sourceList && sourceList.contains(activeEl)
            ? Array.from(sourceList.querySelectorAll('a')).indexOf(activeEl)
            : -1;
        const focusInSources = focusedSourceIndex >= 0;

        // 开关显示条件：带 species 或属于观鸟系列（缺 species 也显示）
        if (!photo || (!photo.species && !photo.birdGuide)) {
            collapsible.hide(focusInBlock);
            return;
        }

        collapsible.setPresent(true);
        collapsible.rememberClosedSlotHeight();
        // 缺 species / 无对应鸟种数据：展开显示与分析失败同款空状态卡
        if (!bird) {
            if (contentEl) contentEl.hidden = true;
            if (missingEl) missingEl.hidden = false;
            collapsible.syncOpen();
            // 来源链接随内容区隐藏；展开态的收起按钮仍可见，承接焦点
            if (focusInSources) {
                const target = collapseBtn || fallbackFocus || trigger;
                if (target) target.focus({ preventScroll: true });
            }
            return;
        }

        if (contentEl) contentEl.hidden = false;
        if (missingEl) missingEl.hidden = true;
        // 标题可用 display_name 覆盖（俗名）；种拉丁名放在标题下方
        if (nameEl) nameEl.textContent = bird.display_name || bird.name || '';
        if (latinEl) {
            latinEl.textContent = bird.latin || '';
            latinEl.hidden = !bird.latin;
        }
        if (statusEl) {
            const level = bird.conservation_level || '';
            const label = level ? (labels[level] || '') : '';
            statusEl.textContent = label;
            statusEl.className = 'lightbox-bird-status' + (level ? ' is-' + level : '');
            statusEl.hidden = !label;
        }

        const values = rankValues(bird);
        rankEls.forEach((el) => renderRank(el, values[el.dataset.rank]));

        const fields = {
            distribution: bird.distribution || '',
            habitat: bird.habitat || '',
            habits: bird.habits || ''
        };
        fieldEls.forEach((el) => {
            el.textContent = fields[el.dataset.field] || '';
        });

        const rebuildSources = !!(sourceList && renderedId !== bird.id);
        if (rebuildSources) {
            sourceList.replaceChildren();
            const separator = sourceList.dataset.separator || '';
            let first = true;
            (bird.source || []).forEach((src) => {
                if (!src || !src.url || !src.label) return;
                if (!first) sourceList.append(document.createTextNode(separator));
                const link = document.createElement('a');
                link.href = src.url;
                link.textContent = src.label;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                sourceList.append(link);
                first = false;
            });
            renderedId = bird.id;
        }

        // 开合状态跨切图保持；块刚被显示时同步一次 aria/inert
        collapsible.syncOpen();

        if (rebuildSources && focusInSources) {
            const links = sourceList ? sourceList.querySelectorAll('a') : [];
            // 按原索引落到新鸟种的来源链接；无链接时退回展开态的收起入口
            const target = links.length
                ? links[Math.min(Math.max(focusedSourceIndex, 0), links.length - 1)]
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
