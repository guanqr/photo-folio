/**
 * 瀑布流跨档位重排的 FLIP 动画与临时行收尾（独立模块；集成见 masonry.js）
 *
 * - 只负责几何/动画：捕获旧计划几何与视口矩形、Invert/Play、内联样式清理、
 *   跨档后滑出视口的临时行延迟收回；「何时重建行计划」仍由 masonry.js 的
 *   rebuildForPlanChange 编排（2026-12-07 自 masonry.js 拆出）
 * - 不反向 import masonry.js：视口范围查询经调用方注入（临时行收回用），
 *   避免与 masonry 的渐进加载模块形成循环依赖
 * - 时长/缓动见 flip.js 的 FLIP_TRANSITION；同档位的冻结缩放保持实时无动画
 */
import { prefersReducedMotion } from './utils.js';
import { FLIP_TRANSITION, FLIP_DURATION, clearFlipInline } from './flip.js';
import { DEFAULT_RATIO, rowCellWidth, rowCellAbsorbs } from './masonry-layout.js';
import { getMasonryState } from './masonry-state.js';

const stateOf = (grid) => getMasonryState(grid);

/* 捕获重建前的整组行计划几何：进入视口的新卡片没有 DOM 旧矩形，
   按旧计划算出它们的旧位置/尺寸，FLIP 才能从原布局位置移入而非浮现 */
export function capturePlanGeometry(grid) {
    const rect = grid.getBoundingClientRect();
    return {
        plan: stateOf(grid).plan,
        layout: stateOf(grid).rowLayout,
        items: stateOf(grid).planItems,
        ratios: stateOf(grid).ratios,
        W: stateOf(grid).lastW,
        gap: stateOf(grid).gap,
        border2: stateOf(grid).border2,
        borderV: stateOf(grid).borderV,
        captionH: stateOf(grid).captionH || 0,
        gridLeft: rect.left,
        gridTopDoc: rect.top + window.scrollY,
        scrollY: window.scrollY
    };
}

/* 按旧行计划计算某张作品在重建前的视口矩形（宽度分配与 applyRows 共用
   rowCellWidth，避免两套取整口径让 FLIP 起点与真实布局错位；行高含图注） */
export function itemRectInPlan(geom, item) {
    if (!geom || !geom.plan || !geom.layout) return null;
    const idx = geom.items.indexOf(item);
    if (idx < 0) return null;
    let rowIdx = -1;
    for (let i = 0; i < geom.plan.length; i++) {
        const row = geom.plan[i];
        if (idx >= row.start && idx < row.start + row.count) {
            rowIdx = i;
            break;
        }
    }
    if (rowIdx < 0) return null;
    const row = geom.plan[rowIdx];
    const entry = geom.layout[rowIdx];
    if (!entry) return null;
    const top = geom.gridTopDoc + entry.top - geom.scrollY;
    let x = geom.gridLeft;
    let remaining = geom.W;
    for (let k = 0; k < row.count; k++) {
        const gi = row.start + k;
        const ratio = geom.ratios.get(geom.items[gi]) || DEFAULT_RATIO;
        const imgW = rowCellWidth(row, k, remaining, ratio, entry.h, geom.border2);
        if (!rowCellAbsorbs(row, k)) {
            remaining -= (imgW + geom.border2) + geom.gap;
        }
        const cardW = imgW + geom.border2;
        if (gi === idx) {
            return {
                left: x,
                top,
                width: cardW,
                height: entry.h + (geom.captionH || 0) + geom.borderV
            };
        }
        x += cardW + geom.gap;
    }
    return null;
}

/* 记录重排前视口内已渲染作品的旧矩形（减弱动态时返回 null）。
   只取视口内：重排后只有视口行会被重建（按窗口渲染），屏外卡片重排后不可见；
   重建前未渲染、重排后新进入视口的卡片没有旧矩形，直接出现（不从屏外飞入） */
export function captureFlipRects(grid) {
    if (prefersReducedMotion() || !stateOf(grid).shownItems.length) return null;
    clearFlipInline(stateOf(grid).shownItems);
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const items = [];
    const rects = [];
    stateOf(grid).shownItems.forEach((item) => {
        if (!item.isConnected || item.classList.contains('is-hidden')) return;
        const r = item.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0 || r.bottom <= 0 || r.top >= vh) return;
        items.push(item);
        rects.push(r);
    });
    return items.length ? { items, rects } : null;
}

/* FLIP 收尾：transform 过渡结束后清内联 transition 与 transform-origin
   （transform 已在 Play 时清空）；监听只挂网格一次（事件冒泡，目标为作品项）。
   不监听 transitioncancel：旧过渡被下一轮 FLIP 取消后，其 cancel 事件会在新
   过渡起播之后才派发，按「当前仍有 transform 过渡」判断会误清新过渡；改用
   flipRebuild 起播后的 FLIP_DURATION+50ms 兜底定时器（见下） */
function bindFlipCleanup(grid) {
    if (stateOf(grid).flipCleanupBound) return;
    stateOf(grid).flipCleanupBound = true;
    const cleanup = (e) => {
        if (e.propertyName !== 'transform') return;
        const item = e.target;
        if (!item.classList || !item.classList.contains('masonry-item')) return;
        if (!(item.style.transition || '').includes('transform')) return;
        item.style.transition = '';
        item.style.transformOrigin = '';
    };
    grid.addEventListener('transitionend', cleanup);
}

/* 对重建后的可见作品执行 FLIP：Last 测量 → Invert 回旧位 → Play 过渡到新位。
   重建后未渲染（is-hidden）或被新视口排除的作品跳过 */
export function flipRebuild(grid, flip) {
    // 两趟循环：先量测全部 Last，再统一写 Invert——逐项 read→write 交错会让
    // 每次量测先冲掉上一项写入的样式、逐项重复样式计算（2026-11-09）
    const moves = [];
    flip.items.forEach((item, i) => {
        if (!item.isConnected || item.classList.contains('is-hidden')) return;
        const f = flip.rects[i];
        const l = item.getBoundingClientRect();
        if (l.width <= 0 || l.height <= 0) return;
        const dx = f.left - l.left;
        const dy = f.top - l.top;
        const sx = f.width / l.width;
        const sy = f.height / l.height;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 &&
            Math.abs(sx - 1) < 0.001 && Math.abs(sy - 1) < 0.001) return;
        moves.push({ item, dx, dy, sx, sy });
    });
    if (!moves.length) return;
    moves.forEach(({ item, dx, dy, sx, sy }) => {
        item.style.transition = 'none';
        item.style.transformOrigin = 'top left';
        item.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    });
    // 强制回流：单次布局读取即提交全部 Invert 起点（同一任务内完成换位与起播）
    void moves[0].item.offsetHeight;
    moves.forEach(({ item }) => {
        item.style.transition = FLIP_TRANSITION;
        item.style.transform = '';
    });
    bindFlipCleanup(grid);
    // 中断/取消兜底：不依赖 transitioncancel（旧事件会误伤新过渡），
    // 起播后 FLIP_DURATION + 50ms 清理仍在 transform 过渡的内联样式；
    // 新一轮 FLIP 会先作废旧定时器
    clearTimeout(stateOf(grid).flipCleanupTimer);
    stateOf(grid).flipCleanupTimer = setTimeout(() => {
        stateOf(grid).flipCleanupTimer = null;
        moves.forEach(({ item }) => {
            if (!(item.style.transition || '').includes('transform')) return;
            item.style.transition = '';
            item.style.transformOrigin = '';
        });
    }, FLIP_DURATION + 50);
}

/* 跨档重排后，重建前可见、重建后落入视口外的作品：临时渲染其新行并参与
   FLIP（滑出视口），动画结束后收回隐藏池；期间若滚入视口则保留。
   避免卡片在视口边缘瞬消（2026-10-31） */
export function scheduleTransientRelease(grid, rowIndices, getViewportRange) {
    if (!rowIndices.length) return;
    clearTransientRelease(grid);
    stateOf(grid).transientReleaseTimer = setTimeout(() => {
        stateOf(grid).transientReleaseTimer = null;
        if (!grid.isConnected || grid !== document.getElementById('masonry-grid')) return;
        const range = getViewportRange(grid);
        rowIndices.forEach((rowIdx) => {
            if (range && rowIdx >= range.start && rowIdx < range.end) return; // 期间滚入视口：保留
            const rowEl = stateOf(grid).renderedRows.get(rowIdx);
            if (!rowEl) return;
            rowEl.querySelectorAll('.masonry-item').forEach((item) => {
                item.classList.add('is-hidden');
                item.style.transition = '';
                item.style.transform = '';
                item.style.transformOrigin = '';
                stateOf(grid).shownSet.delete(item);
                const pos = stateOf(grid).shownItems.indexOf(item);
                if (pos >= 0) stateOf(grid).shownItems.splice(pos, 1);
            });
            // 卡片必须放回网格隐藏池（与 flattenRows 同款顺序插入）——只删行容器会
            // 把卡片一起从 DOM 摘掉，后续筛选 querySelectorAll 会漏掉这些照片
            const firstStray = grid.querySelector(':scope > .masonry-item');
            while (rowEl.firstChild) {
                if (firstStray) grid.insertBefore(rowEl.firstChild, firstStray);
                else grid.appendChild(rowEl.firstChild);
            }
            rowEl.remove();
            stateOf(grid).renderedRows.delete(rowIdx);
        });
    }, FLIP_DURATION + 100);
}

export function clearTransientRelease(grid) {
    if (stateOf(grid).transientReleaseTimer) {
        clearTimeout(stateOf(grid).transientReleaseTimer);
        stateOf(grid).transientReleaseTimer = null;
    }
}
