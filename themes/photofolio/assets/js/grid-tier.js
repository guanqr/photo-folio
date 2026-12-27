/**
 * 按 CSS 布局檔位觀察網格（拍攝檔案統計 / 卡片網格換列共用，2026-12-26 抽取）
 *
 * - 只負責共用骨架：ResizeObserver（rAF 節流）、orientationchange 複核、
 *   SPA 換頁後清理脫離文檔的舊網格觀察器
 * - 檔位滯回與換列動作由調用方注入：initValue / desiredValue / applyValue /
 *   onChange（onChange 可選，如卡片網格需要 FLIP 動畫）
 * - 檔位信號只讀 CSS 變量（breakpoints.js 的 readLayoutTiers），不用
 *   matchMedia/innerWidth——iPad Safari 旋轉後可能陳舊
 * - registry 按 selector 模組級持久化：orientation 訂閱只註冊一次，SPA 多次
 *   呼叫只更新 config / 清理舊網格，不累積閉包
 */
import { onOrientationChange } from './breakpoints.js';

const registries = new Map(); // selector → { config, observed: Map<grid, {ro, value}> }

function recheck(reg, grid, entry) {
    if (!grid.isConnected) return;
    const { desiredValue, applyValue, onChange } = reg.config;
    const next = desiredValue(entry.value);
    if (next === entry.value) return;
    if (onChange) onChange(grid, entry, next);
    else applyValue(grid, next);
    entry.value = next;
}

function recheckAll(reg) {
    for (const [grid, entry] of reg.observed) recheck(reg, grid, entry);
}

export function initTieredGridObserver(config) {
    const { selector } = config;
    let reg = registries.get(selector);
    if (!reg) {
        reg = { config, observed: new Map() };
        registries.set(selector, reg);
        // 旋轉等視口變化：CSS 檔位已重估，但 ResizeObserver 可能因 iPad 視口陳舊未觸發
        onOrientationChange(() => recheckAll(reg));
    } else {
        reg.config = config;
    }
    const { observed } = reg;

    // 清理已脫離文檔的舊網格觀察器（SPA 換頁）
    for (const [grid, entry] of observed) {
        if (!grid.isConnected) {
            if (entry.ro) entry.ro.disconnect();
            observed.delete(grid);
        }
    }

    document.querySelectorAll(selector).forEach((grid) => {
        if (observed.has(grid)) return;
        const entry = { ro: null, value: config.initValue(grid) };
        config.applyValue(grid, entry.value); // 立即接管列數（內聯樣式覆蓋 CSS 媒體查詢降級）
        if ('ResizeObserver' in window) {
            // 排 rAF 執行（不在 RO 回調裡直接寫樣式）：回調內改動被觀察網格的尺寸
            // 會觸發 "ResizeObserver loop completed with undelivered notifications"
            let pending = false;
            entry.ro = new ResizeObserver(() => {
                if (pending) return;
                pending = true;
                requestAnimationFrame(() => {
                    pending = false;
                    recheck(reg, grid, entry);
                });
            });
            entry.ro.observe(grid);
        }
        observed.set(grid, entry);
    });
}
