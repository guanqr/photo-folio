/**
 * 瀑布流排版数学（纯函数，与 DOM 无关；由 masonry.js / masonry-flip.js 引入）
 *
 * 等高两端对齐行布局（2026-12-21）：每行内图片等高、宽度按各自宽高比分配并铺满
 * 容器；基准行高以每行 N 张 3:2 横构图为参照，贪心拼行并在边界处比较「停在此处 /
 * 纳入下一张」取更接近基准者（行高围绕 H 波动）；竖构图会让该行自然调整行高或
 * 容纳更多照片；末行默认左对齐留白，不强行铺满。本模块不读写任何 DOM。
 */

// 图片宽高比读取失败时的兜底值（3:2）；masonry.js 与 masonry-flip.js 共用
export const DEFAULT_RATIO = 1.5;

// 末行放大上限：铺满后行高最多比基准行高高 10%（2026-12-21 改按基准行高 H）
const LAST_ROW_FILL_MAX_RATIO = 1.1;

/* 行高公式（全模块唯一实现）：行高 = (行宽 − 间距 − 边框) / 宽高比之和 */
export function rowHeight(W, count, sum, gap, border2) {
    return (W - gap * (count - 1) - border2 * count) / sum;
}

/* 行高参考值：以「每行 N 张 3:2 横构图（长边 3、宽边 2）」为基准，按实际容器宽度反推
   档位：xs=超窄屏 1 张独占一行、sm=窄屏 2 张、md/lg=中宽屏 3 张（2026-12-21 宽屏基准
   由旧版 4 张改为 3 张；档位判定在 masonry.js 的 updateTier，脚本内以数值等级 0–3 表示） */
export function getTargetRowHeight(containerWidth, gap, border2, tier) {
    const N = tier === 0 ? 1 : (tier === 1 ? 2 : 3);
    return rowHeight(containerWidth, N, N * (3 / 2), gap, border2);
}

/* 末行是否放大铺满（2026-12-21 改为统一按基准行高 H 判定）：
   - 单张末行始终按 H 封顶、不放大；
   - 至少两张时：铺满后行高超过 H × 1.1 即放弃放大；
   - 未超过上限时，再按 H 排布检查右侧余量——连当前集合最窄的一张照片
     都放不下（最窄照片宽 = 宽高比 × H + 左右边框，另需一个行间距）
     才铺满，否则左对齐留白。自然高度不超过 H 时本来就能铺满，
     只需吸收取整余量 */
export function shouldFillLastRow(row, ratios, W, gap, border2, H, minRatio) {
    const hFill = rowHeight(W, row.count, row.sum, gap, border2);
    if (row.count < 2) return hFill <= H; // 单张末行按 H 封顶
    if (hFill > H * LAST_ROW_FILL_MAX_RATIO) return false;
    if (hFill <= H) return true;
    // 未铺满时的实际渲染行高（computeRowLayout 对行高取整）：余量按同口径估算
    const h = Math.round(H);
    let used = border2 * row.count + gap * (row.count - 1);
    for (let k = 0; k < row.count; k++) {
        used += Math.round(ratios[k] * h + border2) - border2;
    }
    return W - used < minRatio * h + border2 + gap;
}

/* 行在给定宽度下的高度：普通行恰好铺满；末行（ragged）默认按基准行高 H
   封顶左对齐留白，仅在 fill 判定为真时按自然高度铺满 */
export function planRowHeight(row, W, gap, border2, H) {
    let h = rowHeight(W, row.count, row.sum, gap, border2);
    if (row.ragged && !row.fill) h = Math.min(h, H);
    return h;
}

/* 贪心分行（行高围绕参考值 H 波动，2026-12-21）：行高 = (行宽 − 间距 − 边框) / 宽高比之和
   最窄档位 xs：每张独占一行（铺满整行、自然高度，不参与拼行）；
   其余档位：逐张累加直到再加一张会低于参考值 H；边界处比较「停在此处 / 纳入下一张」
   两种行高，取更接近 H 的方案（不交换照片顺序）；sm 至少 1 张、md/lg 至少 2 张；
   最后一行（作品耗尽）标记 ragged：默认按 H 封顶左对齐留白，≥2 张时放大
   不超过 H 的 1.1 倍（见 planRowHeight / shouldFillLastRow） */
export function partitionRows(ratios, W, H, gap, border2, tier) {
    const n = ratios.length;
    if (tier === 0) {
        const rows = [];
        for (let i = 0; i < n; i++) {
            rows.push({ start: i, count: 1, ragged: false, sum: ratios[i] });
        }
        return rows;
    }
    const minPhotos = tier <= 1 ? 1 : 2;
    const hOf = (count, sum) => rowHeight(W, count, sum, gap, border2);
    const rows = [];
    let i = 0;
    while (i < n) {
        let sum = 0;
        let count = 0;
        let j = i;
        while (j < n) {
            const cand = hOf(count + 1, sum + ratios[j]);
            if (count >= minPhotos && cand <= H) break; // 再加一张会低于参考值
            sum += ratios[j];
            count++;
            j++;
        }

        let ragged = false;
        if (j === n) {
            // 行计划最后一行（作品耗尽）：默认左对齐留白；只有全局最后一行是 ragged
            ragged = true;
        } else {
            // 行边界微调：比较「停在此处 / 纳入下一张」，取行高最接近 H 者。
            // 注意：不交换作品顺序（JS 数组换序会与 DOM 顺序脱节，导致行划分错位）
            const hCur = hOf(count, sum);
            const hNext = hOf(count + 1, sum + ratios[j]);
            if (Math.abs(hNext - H) < Math.abs(hCur - H)) {
                sum += ratios[j];
                count++;
            }
        }

        rows.push({ start: i, count, ragged, sum });
        i += count;
    }
    return rows;
}

export function rowCellAbsorbs(row, k) {
    return (!row.ragged || row.fill) && k === row.count - 1;
}

/* 行内第 k 张图片的宽度（applyRows 与 itemRectInPlan 共用，避免跨档 FLIP
   起点与实际布局各算一套而脱节）：普通行/判定铺满的 ragged 行末张向下取整
   吸收余量、整行恰好铺满；其余四舍五入（误差正负分布、末张 floor 已使行宽
   总和精确 ≤ W）。ragged 非铺满的末张按自然宽度参与四舍五入（右侧留白） */
export function rowCellWidth(row, k, remaining, ratio, h, border2) {
    if (rowCellAbsorbs(row, k)) {
        return Math.max(1, Math.floor(remaining - border2));
    }
    const cellW = ratio * h + border2;
    return Math.round(cellW - border2);
}
