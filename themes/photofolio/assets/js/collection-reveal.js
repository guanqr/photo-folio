/**
 * 卡片滚动入场：分类/系列卡片在进入视口时交错渐入
 * （2026-10-18 自 main.js 迁出——一功能一文件；换页清理与 lazy-load 同因：
 *  观察器对未揭示目标持强引用，换页后永不 intersect、累积持有已脱离文档的卡片子树）
 */
let categoryObserver = null;

export function initCollectionReveal() {
    // 断开须在早退之前：跳转无卡片页面（about/作品页等）时早退将不可达、
    // 旧观察器持续持有旧页面卡片子树
    if (categoryObserver) {
        categoryObserver.disconnect();
        categoryObserver = null;
    }
    const cards = document.querySelectorAll('.collection-card:not(.is-revealed)');
    const reveals = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    const targets = [...cards, ...reveals];
    if (!targets.length) {
        document.documentElement.classList.add('reveal-ready');
        return;
    }
    if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-revealed'));
        document.documentElement.classList.add('reveal-ready');
        return;
    }
    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target;
            const index = Array.prototype.indexOf.call(cards, target);
            const delay = index >= 0 ? index * 60 : 0;
            setTimeout(() => {
                target.classList.add('is-revealed');
            }, delay);
            observer.unobserve(target);
        });
    }, { rootMargin: '0px 0px -40px 0px' });
    categoryObserver = observer;
    targets.forEach((el) => observer.observe(el));
}
