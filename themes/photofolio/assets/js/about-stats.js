// 拍攝檔案頁統計卡片：跨 769px 斷點的兩列↔單列切換：
// - 列數由 JS 驅動（內聯樣式覆蓋 CSS 媒體查詢——後者保留為無 JS 降級）
// - 檔位信號與瀑布流/卡片網格同源：只讀 :root 的 --layout-tier / --layout-tier-exit
//   （CSS 媒體查詢寫入）；不用 matchMedia/innerWidth——iPad Safari 旋轉後可能陳舊
// - 滯回：升档需 exit 档位 >= 2，降档随基础档位立即生效
// - 換列瞬時切換，不做尺寸/縮放/透明度動畫：統計卡文字密集，任何整卡 scale 都會
//   非等比拉伸文字，width/height 過渡又會讓相鄰卡在換列途中重疊回彈；斷點內只
//   自然重排（2026-12-09）

import { readLayoutTiers, onOrientationChange } from './breakpoints.js';

const observed = new Map(); // grid → { ro, two }

function applyCols(grid, two) {
    // minmax(0, 1fr)：网格轨道只按容器均分，不被卡内长内容撑开
    grid.style.gridTemplateColumns = two
        ? 'minmax(0, 1fr) minmax(0, 1fr)'
        : 'minmax(0, 1fr)';
}

// 帶滯回的目標列數：升档需 exit 档位 >= 2；降档随基础档位立即生效
function desiredTwo(current, tiers) {
    if (current) return tiers.tier >= 2;
    return tiers.tier >= 2 && tiers.exit >= 2;
}

/* 网格列数的复核：ResizeObserver 与 orientationchange 共用 */
function recheck(grid, entry) {
    if (!grid.isConnected) return;
    const next = desiredTwo(entry.two, readLayoutTiers());
    if (next === entry.two) return;
    applyCols(grid, next);
    entry.two = next;
}

// 旋转等视口变化：CSS 档位已重估，但 ResizeObserver 可能因 iPad 视口陈旧未触发
// （订阅收敛在 breakpoints.onOrientationChange）
function recheckAll() {
    for (const [grid, entry] of observed) recheck(grid, entry);
}

export function initAboutStats() {
    onOrientationChange(recheckAll);
    // 清理已脱离文档的旧网格观察器（SPA 换页）
    for (const [grid, entry] of observed) {
        if (!grid.isConnected) {
            entry.ro.disconnect();
            observed.delete(grid);
        }
    }

    document.querySelectorAll('.about-stats').forEach((grid) => {
        if (observed.has(grid)) return;
        const entry = {
            ro: null,
            two: readLayoutTiers().tier >= 2,
        };
        applyCols(grid, entry.two); // 立即接管列数（内联样式覆盖 CSS 媒体查询降级）
        if ('ResizeObserver' in window) {
            /* 排 rAF 执行（不在 RO 回调里直接写样式）：回调内改动被观察网格的尺寸
               会触发 "ResizeObserver loop completed with undelivered notifications" */
            let pending = false;
            entry.ro = new ResizeObserver(() => {
                if (pending) return;
                pending = true;
                requestAnimationFrame(() => {
                    pending = false;
                    recheck(grid, entry);
                });
            });
            entry.ro.observe(grid);
        }
        observed.set(grid, entry);
    });
}
