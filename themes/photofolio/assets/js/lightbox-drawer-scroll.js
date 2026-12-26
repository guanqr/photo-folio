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
