// 拍攝檔案頁統計卡片：跨 769px 斷點的兩列↔單列切換：
// - 列數由 JS 驅動（內聯樣式覆蓋 CSS 媒體查詢——後者保留為無 JS 降級）
// - 檔位信號與瀑布流/卡片網格同源：只讀 :root 的 --layout-tier / --layout-tier-exit
//   （CSS 媒體查詢寫入）；不用 matchMedia/innerWidth——iPad Safari 旋轉後可能陳舊
// - 滯回：升档需 exit 档位 >= 2，降档随基础档位立即生效
// - 換列瞬時切換，不做尺寸/縮放/透明度動畫：統計卡文字密集，任何整卡 scale 都會
//   非等比拉伸文字，width/height 過渡又會讓相鄰卡在換列途中重疊回彈；斷點內只
//   自然重排（2026-12-09）

import { readLayoutTiers } from './breakpoints.js';
import { initTieredGridObserver } from './grid-tier.js';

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

export function initAboutStats() {
    initTieredGridObserver({
        selector: '.about-stats',
        initValue: () => readLayoutTiers().tier >= 2,
        desiredValue: (current) => desiredTwo(current, readLayoutTiers()),
        applyValue: applyCols
    });
}
