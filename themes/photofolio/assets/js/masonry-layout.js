/**
 * 瀑布流排版数学（纯函数，与 DOM 无关；由 masonry.js / masonry-flip.js 引入）
 *
 * 固定欄等寬自然高度網格（2026-12-19 畫冊重構）：每行固定 cols 張，
 * 欄寬向下取整等分，照片高度按自身比例自然計算；本模块不读写任何 DOM。
 */

// 图片宽高比读取失败时的兜底值（3:2）；masonry.js 与 masonry-flip.js 共用
export const DEFAULT_RATIO = 1.5;

/* 每行固定張數：xs=1 欄、sm=2 欄、md/lg=3 欄；不再按寬高比貪心拼行 */
export function getColumnCount(tier) {
    return tier <= 0 ? 1 : (tier === 1 ? 2 : 3);
}

/* 固定欄單元寬度（含左右邊框）：整數向下取整，確保每行 N 欄 + 間距不超過容器寬 */
export function fixedCellWidth(W, cols, gap) {
    return Math.max(1, Math.floor((W - gap * (cols - 1)) / cols));
}

/* 固定分欄分行：每行恰有 cols 張（末行可不足），照片按自身比例在欄內自然高度、
   頂部對齊；行高度由該行最高照片 + 圖注 + 邊框決定（見 masonry.js computeRowLayout） */
export function partitionRows(ratios, tier) {
    const cols = getColumnCount(tier);
    const rows = [];
    for (let i = 0; i < ratios.length; i += cols) {
        rows.push({
            start: i,
            count: Math.min(cols, ratios.length - i),
            cols
        });
    }
    return rows;
}
