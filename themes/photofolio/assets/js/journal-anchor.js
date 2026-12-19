import { prefersReducedMotion } from './utils.js';

/**
 * 日誌/關於本站正文小标题锚点：点击后与返回顶部同款原生平滑滚动（减弱动态直跳），
 * 按目标 scroll-margin-top 预留固定导航高度，并更新地址栏 hash。
 * 全局委托一次；SPA 换页后的页面同样生效。
 */

// 锚点左缘与导航左侧边缘齐平时切到右侧；按实际几何测量，不依赖固定视口阈值。
export function syncJournalAnchorSide() {
    const logo = document.querySelector('.site-logo');
    const navLeft = logo ? logo.getBoundingClientRect().left : 0;

    const content = document.querySelector('.journal-content');
    if (content) {
        const anchor = content.querySelector('.journal-anchor');
        if (anchor) {
            // 先移除右侧类，量取左侧模式的真实位置（同一帧内恢复，锚点默认透明）
            content.classList.remove('is-anchor-right');
            const anchorLeft = anchor.getBoundingClientRect().left;
            content.classList.toggle('is-anchor-right', anchorLeft <= navLeft + 0.5);
        }
    }

    // 首页区块标题：容器贴边（锚点会越出视口左缘）时切到标题右侧，宽屏保留标题前
    document.querySelectorAll('.home-section-head.has-heading-anchor').forEach((head) => {
        const anchor = head.querySelector('.journal-anchor');
        if (!anchor) return;
        head.classList.remove('is-anchor-right');
        head.classList.toggle('is-anchor-right', anchor.getBoundingClientRect().left < 8);
    });
}

let resizeRaf = 0;
function scheduleAnchorSync() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        syncJournalAnchorSide();
    });
}

export function initJournalAnchors() {
    syncJournalAnchorSide();
    window.addEventListener('resize', scheduleAnchorSync, { passive: true });
    window.addEventListener('orientationchange', scheduleAnchorSync);

    document.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const link = e.target.closest('.journal-anchor');
        if (!link) return;
        const hash = link.getAttribute('href') || '';
        if (!hash.startsWith('#')) return;
        const id = decodeURIComponent(hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        e.preventDefault();
        const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        history.pushState(null, '', hash);
    });
}
