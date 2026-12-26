/**
 * SPA 導航頂部進度條（2026-12-26 自 page-transition.js 拆出）
 *
 * fetch 無 Content-Length 可依賴：寬度模擬推進（快速到 25% → 緩慢蠕動至
 * 80% 保持），內容替換完成後衝到 100% 短暫停留後淡出收起；惰性創建
 * （首次導航才插入 DOM）；失敗/超時走完整導航回退——整頁重載自然重置。
 */
let progressEl = null;
let progressTimer = null;
// 收尾兩級定時器入模塊級槽位：快速連導（500ms 內再次導航）時 startProgress
// 先作廢舊收尾鏈——否則舊定時器會把第二次導航的進度條中途熄滅
let progressFadeTimer = null;
let progressResetTimer = null;

export function startProgress() {
    if (!progressEl) {
        progressEl = document.createElement('div');
        progressEl.className = 'spa-progress';
        progressEl.style.width = '0';
        document.body.appendChild(progressEl);
    }
    if (progressTimer) clearInterval(progressTimer);
    clearTimeout(progressFadeTimer);
    clearTimeout(progressResetTimer);
    progressEl.style.transition = 'width var(--transition-standard), opacity var(--transition-micro)';
    progressEl.style.opacity = '1';
    progressEl.style.width = '25%';
    let pct = 25;
    progressTimer = setInterval(() => {
        if (pct >= 80) {
            clearInterval(progressTimer);
            progressTimer = null;
            return;
        }
        pct = Math.min(80, pct + 4);
        progressEl.style.width = pct + '%';
    }, 300);
}

export function finishProgress() {
    if (!progressEl) return;
    if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
    }
    progressEl.style.width = '100%';
    progressFadeTimer = setTimeout(() => {
        progressEl.style.opacity = '0';
        progressResetTimer = setTimeout(() => { progressEl.style.width = '0'; }, 250);
    }, 250);
}
