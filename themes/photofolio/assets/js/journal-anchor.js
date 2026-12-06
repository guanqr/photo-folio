import { prefersReducedMotion } from './utils.js';

/**
 * 日誌/關於本站正文小标题锚点：点击后与返回顶部同款原生平滑滚动（减弱动态直跳），
 * 按目标 scroll-margin-top 预留固定导航高度，并更新地址栏 hash。
 * 全局委托一次；SPA 换页后的页面同样生效。
 */
export function initJournalAnchors() {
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
