/**
 * 瀑布流筛选切换 / 清空筛选的重启（独立模块；集成见 masonry.js）
 *
 * - 120ms 淡出衔接、连点作废旧重启、`restartPromise` 供 `?p=` 深链等待
 *   筛选结果稳定；真正的行计划/视口重建经注入的 rebuildPlanState 完成
 * - 依赖由 masonry.js 注入（计划重建、首屏揭示、滚动补载）；FLIP 内联清理与
 *   临时行定时器直接复用 flip.js / masonry-flip.js，不反向 import masonry.js
 *  （2026-12-07 自 masonry.js 拆出）
 * - 控制器为模块单例：淡出定时器与 finish 句柄跨 SPA 换页保留，initMasonry
 *   入口仍调用 cancelPendingRestart 作废上一页未执行的重启
 */
import { clearFlipInline } from './flip.js';
import { clearTransientRelease } from './masonry-flip.js';
import { getMasonryState } from './masonry-state.js';

const stateOf = (grid) => getMasonryState(grid);

export function createMasonryFilter({
    clearRenderQueue, rebuildPlanState, revealInitialRows, updateRowsOnScroll
}) {
    let restartFadeTimer = null;
    let restartFadeFinish = null; // 未执行筛选重启的收尾句柄（清 promise + 释放等待者）

    /* 取消尚未执行的筛选重启：清定时器并收尾（清 restartPromise、释放等待者）。
       SPA 换页 / 连点筛选时旧重启不再执行；等待者会改等新一次重启 */
    function cancelPendingRestart() {
        if (restartFadeTimer) {
            clearTimeout(restartFadeTimer);
            restartFadeTimer = null;
        }
        if (restartFadeFinish) {
            const finish = restartFadeFinish;
            restartFadeFinish = null;
            finish();
        }
    }

    /* 筛选切换 / 清空筛选：按给定作品集合重建行计划与整页高度。
       入口立即递增 gen，120ms 窗口内的旧滚动/深链不会按旧集合渲染；
       restartPromise 供 ?p= 深链等待筛选结果稳定。
       重启前旧集合整体快速淡出（0.12s）：与新窗口内容衔接、替代瞬间消失；
       连点筛选时旧定时器作废（网格保持淡出态直至最后一次切换执行） */
    function restartMasonryGrid(grid, items) {
        const state = stateOf(grid);
        if (!grid || !state || !state.planItems) return;

        cancelPendingRestart(); // 连点筛选：旧重启作废，旧等待者释放后改等新 promise
        clearRenderQueue(grid); // 旧集合的逐行队列立即停止，等新计划重新入队
        stateOf(grid).gridGen = (stateOf(grid).gridGen || 0) + 1; // 入口即作废 120ms 窗口内的旧批次

        let resolveDone;
        const done = new Promise((resolve) => { resolveDone = resolve; });
        const finish = () => {
            if (stateOf(grid).restartPromise === done) stateOf(grid).restartPromise = null;
            if (restartFadeFinish === finish) restartFadeFinish = null;
            resolveDone();
        };
        stateOf(grid).restartPromise = done;
        restartFadeFinish = finish;

        const run = () => {
            restartFadeTimer = null;
            restartFadeFinish = null;
            grid.style.transition = '';
            grid.style.opacity = '';
            if (!grid.isConnected) { finish(); return; } // SPA 已换页：不再操作旧网格
            restartGrid(grid, items);
            finish();
        };
        grid.style.transition = 'opacity 0.12s ease';
        grid.style.opacity = '0.4';
        restartFadeTimer = setTimeout(run, 120);
    }

    function restartGrid(grid, items) {
        clearTransientRelease(grid); // 上一轮跨档临时行的收尾定时器作废
        stateOf(grid).gridGen = (stateOf(grid).gridGen || 0) + 1; // 作废在途的旧批次淡入
        // 在途 FLIP 的内联残留不带入筛选后的布局（重建前的节点集合）
        clearFlipInline(Array.from(grid.querySelectorAll('.masonry-item')));
        rebuildPlanState(grid, { items, resetRevealed: true });
        stateOf(grid).windowPaused = false;

        // 筛选结果更短时滚出网格底部：回退到能看到网格末尾的位置
        const gridBottom = grid.getBoundingClientRect().top + window.scrollY + stateOf(grid).planHeight;
        if (gridBottom < window.scrollY) {
            window.scrollTo({ top: Math.max(0, gridBottom - window.innerHeight + 160), behavior: 'auto' });
        }
        revealInitialRows(grid);
        updateRowsOnScroll(grid);
        grid.classList.add('masonry-ready');
        grid.classList.remove('is-masonry-pending');
    }

    return { restartMasonryGrid, cancelPendingRestart };
}
