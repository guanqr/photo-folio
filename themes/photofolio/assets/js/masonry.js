/**
 * 作品网格引擎（两端对齐行布局，行高自然变化、行宽恰好铺满）
 *
 * - 行高 = (行宽 − 间距 − 边框) / 宽高比之和，由本行内容自然决定，行高可以变化
 * - 每行恰好铺满容器（右缘对齐），作品间间距全局统一（CSS gap 0.5em，引擎读取计算样式）
 * - 贪心分行以参考值 H（最宽布局每行 4 张 3:2 宽幅作品的基准）为目标，
 *   行高天然落在 H 附近；作品严格保持自身长宽比（object-fit: cover 仅兜底取整误差）
 * - 超窄屏 ≤500px：每行 1–2 张——3:2 横构图独占一行（行高基准 H = 行宽 × 2/3），
 *   竖构图（宽高比 < 1）绝不落单，与相邻作品同行
 * - 末行默认不强行对齐：左侧对齐、右侧留白；≥2 张时以常规行最小实际行高为基准，
 *   铺满后不超过其 1.1 倍且余量连最窄照片都放不下才放大，单张末行仍按 H 封顶
 *  （见 shouldFillLastRow，2026-11-01 用户裁定）
 * - 整页容器 + 渐进加载（2026-10-31）：初始化时一次算完整组行计划并把网格高度设为总高——
 *   滚动条一开始就是完整长度；首屏只揭示可见窗口内的行（不额外预载），由串行队列
 *   一次建立一行（图片请求与入场都逐行）；之后正常下拉按行逐行补载，已渲染的行保留
 *   （滚回不闪）。拖到未渲染区域时只补视口内的行，同样逐行建立；
 *   刷新恢复滚动位置时只揭示当前视口行
 * - 行容器按计划绝对定位，未渲染的卡片留在隐藏池（无 src、不请求图片）
 * - 逐张淡入（60ms/张），图片未到时由 LQIP 模糊底图占位
 * - resize：同档位行成员冻结、只按新宽度重算行高与位置（实时无动画）；跨档位重排整组行，
 *   对视口内已渲染卡片做 FLIP（锚点补偿滚动位置），滑出视口的卡片临时保留参与
 *   动画、新进入视口的卡片按旧行计划位置移入，换行有平滑过渡
 */

import { prefersReducedMotion, markImageLoaded } from './utils.js';
import { readLayoutTiers, onOrientationChange } from './breakpoints.js';
import {
    DEFAULT_RATIO, getTargetRowHeight, shouldFillLastRow, planRowHeight,
    partitionRows, rowCellAbsorbs, rowCellWidth
} from './masonry-layout.js';
import {
    capturePlanGeometry, captureFlipRects, itemRectInPlan,
    flipRebuild, scheduleTransientRelease, clearTransientRelease
} from './masonry-flip.js';
import { createMasonryFilter } from './masonry-filter.js';
import { initMasonryState, getMasonryState } from './masonry-state.js';

const stateOf = (grid) => getMasonryState(grid);
// 作品项/图片的就绪标记集中为 WeakMap/WeakSet，不再往 DOM 元素挂下划线属性
const itemImages = new WeakMap();
const ratioWarnedImages = new WeakSet();
const ratioWatchedImages = new WeakSet();
const itemImage = (item) => {
    let img = itemImages.get(item);
    if (!img) {
        img = item.querySelector('img.photo-img');
        if (img) itemImages.set(item, img);
    }
    return img;
};
const REVEAL_STAGGER = 60; // 逐张揭示间隔 ms
const DEFAULT_ROW_LOAD_RATIO = 0.75; // 下一行至少 3/4 进入视口才补载，config 缺省值

let resizeBound = false;
let windowBound = false;
let windowRaf = 0;
let gridObserver = null; // 每页只有一个网格；SPA 换页时断开旧观察，避免持有已脱离文档的整棵网格子树

// 筛选重启控制器（模块单例：淡出定时器/等待者跨 SPA 换页保留）；
// 依赖函数均为本模块的 function 声明，初始化时已提升可用
const filter = createMasonryFilter({
    clearRenderQueue,
    rebuildPlanState,
    revealInitialRows,
    updateRowsOnScroll
});
export const restartMasonryGrid = filter.restartMasonryGrid;

export function initMasonry(skipInitialReveal = false) {
    // SPA 换页：上一页尚未执行的筛选重启作废（避免旧网格继续渲染/启动监听）
    filter.cancelPendingRestart();
    const grid = document.getElementById('masonry-grid');
    // 换页先断开旧观察（与 lazy-load 同款：清理先于一切早退——跳转无网格页
    // （about/足迹列表/首页/404）时早退将不可达，观察器会持续持有已脱离
    // 文档的整棵作品子树，2026-10-18）
    if (gridObserver) {
        gridObserver.disconnect();
        gridObserver = null;
    }
    if (!grid) return;
    initMasonryState(grid); // 网格状态单源（WeakMap）；同页重入保留 origOrder
    clearRenderQueue(grid); // 同页重入/异常残留的行队列先作废
    clearTransientRelease(grid); // 上一轮跨档临时行的收尾定时器作废

    const allItems = Array.from(grid.querySelectorAll('.masonry-item'));
    if (allItems.length === 0) return;

    // 全部先隐藏（不依赖 baseof 的内联脚本——SPA 跳转时内联脚本不会执行，
    // 否则未进入窗口的作品会以原始尺寸占据版面）
    allItems.forEach((item) => item.classList.add('is-hidden'));

    // 原始展示顺序基准必须在任何行容器创建前捕获：首屏行会把卡片移出隐藏池，
    // 之后再查 DOM 顺序会变成「隐藏池 + 首屏行」，筛选/重置按错误基准排序（2026-10-31）
    if (!stateOf(grid).origOrder) {
        stateOf(grid).origOrder = new Map(allItems.map((el, i) => [el, i]));
    }
    stateOf(grid).planItems = allItems; // 行计划覆盖的作品集合（筛选重启时替换为筛选结果）
    stateOf(grid).shownItems = []; // 已渲染过的作品（视口锚点补偿读取；灯箱集合改按 planItems，2026-10-31）
    stateOf(grid).shownSet = new Set();
    stateOf(grid).renderedRows = new Map(); // 已渲染行：行号 → 行容器
    stateOf(grid).ratios = new Map(allItems.map((item) => [item, ratioOf(grid, item)]));
    stateOf(grid).cardBorder = 0;
    stateOf(grid).cardBorderV = 0;
    stateOf(grid).gap = 0;
    // 行基准档位（数值等级对应 xs=超窄屏 ≤500、sm=窄屏 501-768 与汉堡断点一致、md=中屏 769-1000、lg=宽屏 >1000）；
    // 带滞回，防止断点附近来回切换；按当前宽度初始化
    stateOf(grid).tier = null;
    updateTier(grid);
    stateOf(grid).gridGen = 0; // 网格状态代次：筛选重启/跨档重排递增、作废旧批次淡入计时器
    stateOf(grid).lastW = 0;
    stateOf(grid).windowPaused = skipInitialReveal; // 带筛选参数的 URL：等筛选重启完成后再渲染窗口
    grid.classList.remove('is-fallback');
    grid.classList.add('is-virtual'); // 行容器绝对定位 + 网格高度 = 完整行计划总高
    stateOf(grid).plan = buildPlan(grid); // 整组行计划与每行 top（按当前宽度/档位一次算好）
    setGridHeight(grid);

    // 观察网格自身尺寸变化（滚动条出现/消失等），自动重排行布局
    if (typeof ResizeObserver !== 'undefined') {
        gridObserver = new ResizeObserver(() => scheduleRelayout(grid));
        gridObserver.observe(grid);
    }

    // 带筛选参数的 URL 刷新时跳过首屏揭示，交由筛选恢复流程统一揭示——
    // 否则未筛选的行会先闪现、再被筛选重启隐藏，出现「显示→消失→再显示」的跳变
    if (!skipInitialReveal) {
        revealInitialRows(grid);
        updateRowsOnScroll(grid);
    }
    grid.classList.add('masonry-ready');
    grid.classList.remove('is-masonry-pending'); // 真实高度已建立，解除两行占位
}

/* ===== 行计划与窗口渲染 ===== */

/* 每张作品的宽高比：优先取照片数据回填的 width/height 属性（构建期写入，
   管线保证恒有）——整组行计划在初始化时一次算好，不再等待图片测量。
   属性缺失（数据地雷）不阻塞渲染：按 3:2 兜底并挂一次 load 校正——图片
   就绪后以自然宽高重算比例并重建行计划，不会整会话按 3:2 裁切竖构图
   （2026-10-28） */
function ratioOf(grid, item) {
    const img = itemImage(item);
    if (!img) return DEFAULT_RATIO;
    const w = parseFloat(img.getAttribute('width'));
    const h = parseFloat(img.getAttribute('height'));
    if (w > 0 && h > 0) return w / h;

    warnMissingDimensions(img);
    // 已加载（如筛选重启时）直接用真实比例，无需等下一次 load
    const loadedRatio = naturalRatio(img);
    if (loadedRatio) return loadedRatio;
    watchRatioOnLoad(grid, item, img);
    return DEFAULT_RATIO;
}

function naturalRatio(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    return (w > 0 && h > 0) ? w / h : 0;
}

function warnMissingDimensions(img) {
    if (ratioWarnedImages.has(img)) return;
    ratioWarnedImages.add(img);
    console.warn('[masonry] width/height missing, using 3:2 until load:',
        img.getAttribute('data-src') || img.src || '(pending)');
}

/* 缺尺寸图片加载完成：把自然比例写回 ratios 并重建行计划——
   行高依赖计划行的 sum，比例变化必须重算整组计划才能生效 */
function watchRatioOnLoad(grid, item, img) {
    if (ratioWatchedImages.has(img)) return;
    ratioWatchedImages.add(img);
    img.addEventListener('load', () => {
        if (!grid.isConnected || !stateOf(grid).ratios) return;
        const ratio = naturalRatio(img);
        const old = stateOf(grid).ratios.get(item);
        if (!ratio || (old && Math.abs(old - ratio) < 0.001)) return;
        stateOf(grid).ratios.set(item, ratio);
        // 重新规划整组行并保持视口锚点（与跨档重排同路径）
        rebuildForPlanChange(grid);
    }, { once: true });
}

/* 按当前宽度/档位为整组（筛选后）作品预计算行计划：
   行 = 一段连续作品，start/count/sum 以 planItems 为坐标系；
   全局最后一行可能标记 ragged（默认左对齐留白，铺满判定见 shouldFillLastRow），
   其余行都恰好铺满 */
function buildPlan(grid) {
    const W = getGridWidth(grid);
    const gap = getRowGap(grid);
    const border2 = getCardBorder(grid);
    updateTier(grid);
    const H = getTargetRowHeight(W, gap, border2, stateOf(grid).tier);
    const ratios = stateOf(grid).planItems.map((item) => stateOf(grid).ratios.get(item) || DEFAULT_RATIO);
    // 当前集合最窄照片的宽高比：末行留白判定用（筛选后集合内「放得下一张照片」的口径）
    let minRatio = Infinity;
    ratios.forEach((ratio) => {
        if (ratio < minRatio) minRatio = ratio;
    });
    stateOf(grid).planMinRatio = Number.isFinite(minRatio) ? minRatio : DEFAULT_RATIO;
    const plan = partitionRows(ratios, W, H, gap, border2, true, stateOf(grid).tier);
    computeRowLayout(grid, plan);
    return plan;
}

/* 每行 top/高度与整组总高：行高与「卡片上下边框」之和 + 行距——
   网格高度设为总高后，滚动条从一开始就覆盖完整作品集合（2026-10-31） */
function computeRowLayout(grid, plan) {
    const W = getGridWidth(grid);
    const gap = getRowGap(grid);
    const border2 = getCardBorder(grid);
    const borderV = getCardBorderV(grid);
    const H = getTargetRowHeight(W, gap, border2, stateOf(grid).tier);
    const layout = [];
    let top = 0;
    // 常规行（非末行）的最小实际渲染行高：末行留白/放大判定与高度上限以它为基准
    // （2026-11-01 用户裁定：不按目标行高 H，而按实际最低行，避免末行明显更大）
    const regularHeights = plan
        .slice(0, Math.max(0, plan.length - 1))
        .map((row) => Math.round(planRowHeight(row, W, gap, border2, H)));
    const minRowH = regularHeights.length ? Math.min(...regularHeights) : Math.round(H);
    stateOf(grid).minRowH = minRowH;
    // 末行若标记为 ragged：逐宽度重判是否放大铺满——同一档位 resize 时
    // 最小行高与余量都在变，判定必须跟着当前宽度走（2026-10-31）
    const last = plan[plan.length - 1];
    if (last && last.ragged) {
        const ratios = stateOf(grid).planItems
            .slice(last.start, last.start + last.count)
            .map((item) => stateOf(grid).ratios.get(item) || DEFAULT_RATIO);
        last.fill = shouldFillLastRow(last, ratios, W, gap, border2, H, minRowH, stateOf(grid).planMinRatio || DEFAULT_RATIO);
    }
    for (const row of plan) {
        const h = Math.round(planRowHeight(row, W, gap, border2, H, minRowH));
        layout.push({ top, h });
        top += h + borderV + gap;
    }
    stateOf(grid).rowLayout = layout;
    stateOf(grid).planHeight = layout.length ? top - gap : 0;
    stateOf(grid).lastW = W;
    stateOf(grid).gap = gap;
    stateOf(grid).border2 = border2;
    stateOf(grid).borderV = borderV;
    return layout;
}



function setGridHeight(grid) {
    grid.style.height = (stateOf(grid).planHeight || 0) + 'px';
}

/* 首屏揭示行数：只覆盖当前可见窗口，不额外预载。
   网格在首屏下方（可见高度 <= 0）时返回 0，滚近后由补载逻辑处理 */
function initialRowCount(grid) {
    const W = getGridWidth(grid);
    const gap = getRowGap(grid);
    const border2 = getCardBorder(grid);
    const H = getTargetRowHeight(W, gap, border2, stateOf(grid).tier);
    const minRowH = stateOf(grid).minRowH || H;
    const visible = (window.innerHeight || 800) - Math.max(0, grid.getBoundingClientRect().top);
    if (visible <= 0) return 0;
    let acc = 0;
    let n = 0;
    while (n < stateOf(grid).plan.length && acc < visible) {
        const row = stateOf(grid).plan[n];
        acc += planRowHeight(row, W, gap, border2, H, minRowH) + gap;
        n++;
    }
    return n;
}

/* 首屏揭晓：入队逐行建立（不是一次建好后错开淡入）。
   刷新时浏览器已恢复滚动位置（网格顶部在视口上方）：只揭示当前视口内的行，
   不再从顶部前缀开始——否则恢复位置的那一段会走补行分支、看不到动画 */
function revealInitialRows(grid) {
    let first = 0;
    let last = initialRowCount(grid);
    if (grid.getBoundingClientRect().top < 0) {
        const range = viewportRowRange(grid);
        if (!range) return;
        first = range.start;
        last = range.end;
    }
    const indices = [];
    for (let i = first; i < last; i++) indices.push(i);
    enqueueRows(grid, indices);
}

/* 已渲染的连续前缀行数（正常下拉从 0 开始；跳转后前缀可能不变） */
function renderedPrefixRows(grid) {
    let n = 0;
    while (stateOf(grid).renderedRows.has(n)) n++;
    return n;
}

/* 视口在行计划坐标系中的范围（不加上下预载）：
   用于跳到未渲染区域时补视口内的行 */
function viewportRowRange(grid) {
    const layout = stateOf(grid).rowLayout;
    if (!layout || layout.length === 0) return null;
    const rect = grid.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const top = -rect.top;
    const bottom = vh - rect.top;
    const borderV = stateOf(grid).borderV || 0;

    // 第一个「行底 > 视口顶」的行
    let lo = 0;
    let hi = layout.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (layout[mid].top + layout[mid].h + borderV > top) hi = mid;
        else lo = mid + 1;
    }
    const start = lo;
    // 第一个「行顶 >= 视口底」的行
    lo = start;
    hi = layout.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (layout[mid].top < bottom) lo = mid + 1;
        else hi = mid;
    }
    const end = lo;
    if (start >= layout.length || start >= end) return null;
    return { start, end };
}

/* 批量补视口内的行（跳转/快速拖动）：把行加入串行队列，一次只建立一行；
   跨档重排用 instant 直接落位（不排动画队列）。 */
function renderVisibleRows(grid, instant = false) {
    const range = viewportRowRange(grid);
    if (!range) return;
    const indices = [];
    for (let i = range.start; i < range.end; i++) {
        if (!stateOf(grid).renderedRows.has(i)) indices.push(i);
    }
    if (instant) {
        indices.forEach((i) => renderRow(grid, i, true));
        return;
    }
    // 跳转目标优先：只保留仍在视口内的待办行，再加入当前视口行；
    // 不清队列计时器——滚动事件连续到来时仍保持一次只建立一行
    enqueueRows(grid, indices, true);
}

/* 行渲染队列：一次只建立一行（移入卡片、赋 src、排淡入）；
   下一行在本行最后一张开始淡入时建立（不再额外停顿）——图片请求逐行，
   入场节奏与改造前「每张 60ms 连续接续」一致。
   visibleOnly：丢弃不在当前视口范围内的待办行（跳转时优先补视口内的行） */
function enqueueRows(grid, indices, visibleOnly = false) {
    if (!grid || !grid.isConnected || !indices || !indices.length) return;
    if (!stateOf(grid).renderQueue) {
        stateOf(grid).renderQueue = [];
        stateOf(grid).queuedRows = new Set();
    }
    if (visibleOnly) {
        const keep = new Set(indices);
        const kept = [];
        const keptSet = new Set();
        for (const i of stateOf(grid).renderQueue) {
            if (keep.has(i)) {
                kept.push(i);
                keptSet.add(i);
            }
        }
        stateOf(grid).renderQueue = kept;
        stateOf(grid).queuedRows = keptSet;
    }
    for (const i of indices) {
        if (i < 0 || i >= stateOf(grid).plan.length) continue;
        if (stateOf(grid).renderedRows.has(i) || stateOf(grid).queuedRows.has(i)) continue;
        stateOf(grid).queuedRows.add(i);
        stateOf(grid).renderQueue.push(i);
    }
    drainRenderQueue(grid);
}

function drainRenderQueue(grid) {
    if (!grid || !grid.isConnected) {
        if (grid) clearRenderQueue(grid);
        return;
    }
    if (stateOf(grid).queueTimer) return; // 上一行还没到下一行的时间
    const queue = stateOf(grid).renderQueue || [];
    let next = null;
    while (queue.length) {
        const idx = queue.shift();
        stateOf(grid).queuedRows.delete(idx);
        if (!stateOf(grid).renderedRows.has(idx) && stateOf(grid).plan[idx]) {
            next = idx;
            break;
        }
    }
    if (next == null) return;
    renderRow(grid, next, false);
    const count = (stateOf(grid).plan[next] && stateOf(grid).plan[next].count) || 1;
    stateOf(grid).queueTimer = setTimeout(() => {
        stateOf(grid).queueTimer = null;
        if (!grid.isConnected) {
            clearRenderQueue(grid);
            return;
        }
        drainRenderQueue(grid);
    }, count * REVEAL_STAGGER);
}

function clearRenderQueue(grid) {
    if (!grid) return;
    if (stateOf(grid).queueTimer) {
        clearTimeout(stateOf(grid).queueTimer);
        stateOf(grid).queueTimer = null;
    }
    stateOf(grid).renderQueue = [];
    stateOf(grid).queuedRows = new Set();
}

/* 滚动补载：正常下拉时从已渲染前缀逐行补下一行——下一行至少 rowLoadRatio 比例
   进入视口才加载；视口已越过已渲染内容（拖到未渲染区域）时只补视口内的行，避免空白。
   所有补行都只入队，由串行队列一次建立一行 */
function updateRowsOnScroll(grid) {
    if (!grid || !grid.isConnected || stateOf(grid).windowPaused || !stateOf(grid).plan || !stateOf(grid).rowLayout) return;
    if (stateOf(grid).restartPromise) return; // 筛选重启会按新集合重建并揭示首屏
    const plan = stateOf(grid).plan;
    if (plan.length === 0) return;

    const rect = grid.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const layout = stateOf(grid).rowLayout;
    const borderV = stateOf(grid).borderV || 0;
    const prefixN = renderedPrefixRows(grid);
    if (prefixN >= plan.length) return;
    const prefixBottom = prefixN ? layout[prefixN - 1].top + layout[prefixN - 1].h + borderV : 0;
    const viewTop = -rect.top;

    // 视口已越过已渲染内容：只补视口内的行（仍逐行建立）
    if (viewTop > prefixBottom + 1) {
        renderVisibleRows(grid);
        return;
    }

    // 正常下拉：下一行至少 ratio 高度进入视口才入队；一次可入队多行，队列会逐行建立
    const ratio = Math.min(1, Math.max(0, gridFloat(grid, 'rowLoadRatio', DEFAULT_ROW_LOAD_RATIO)));
    const indices = [];
    let n = prefixN;
    let guard = 0;
    while (n < plan.length && guard++ < plan.length) {
        const rowLayout = layout[n];
        if (!rowLayout) break;
        const rowTopViewport = rect.top + rowLayout.top;
        const visibleRatio = rowLayout.h > 0 ? (vh - rowTopViewport) / rowLayout.h : 1;
        if (visibleRatio < ratio) break;
        indices.push(n);
        n++;
    }
    enqueueRows(grid, indices);
}

/* 建立一行：卡片从隐藏池移入绝对定位行容器、赋 src、按计划尺寸排版并淡入。
   instant（深链/跨档重排）：跳过淡入直接显示 */
function renderRow(grid, rowIndex, instant = false) {
    if (!stateOf(grid).renderedRows || stateOf(grid).renderedRows.has(rowIndex)) return;
    const row = stateOf(grid).plan[rowIndex];
    const layout = stateOf(grid).rowLayout[rowIndex];
    if (!row || !layout) return;

    const items = stateOf(grid).planItems.slice(row.start, row.start + row.count);
    const rowEl = document.createElement('div');
    rowEl.className = 'masonry-row';
    rowEl.dataset.rowIndex = String(rowIndex);
    rowEl.style.top = layout.top + 'px';
    items.forEach((item) => rowEl.appendChild(item));
    insertRowSorted(grid, rowEl, rowIndex);

    const ratios = items.map((item) => stateOf(grid).ratios.get(item) || DEFAULT_RATIO);
    applyRows(items, [{ start: 0, count: row.count, h: layout.h, ragged: row.ragged, fill: row.fill }], ratios,
        stateOf(grid).lastW, stateOf(grid).gap, stateOf(grid).border2);

    items.forEach((item) => {
        if (!stateOf(grid).shownSet.has(item)) {
            stateOf(grid).shownSet.add(item);
            stateOf(grid).shownItems.push(item);
        }
        prepareItemImage(item);
    });
    stateOf(grid).renderedRows.set(rowIndex, rowEl);
    if (stateOf(grid).queuedRows) stateOf(grid).queuedRows.delete(rowIndex);
    revealItems(grid, items, instant);
}

/* 行容器按行号排序插入，保持 DOM 顺序 = 展示顺序；灯箱集合按 planItems
   生成（含隐藏池中无 src 的卡片），不依赖行容器的 DOM 顺序（2026-10-31） */
function insertRowSorted(grid, rowEl, index) {
    const rows = grid.querySelectorAll(':scope > .masonry-row');
    for (const el of rows) {
        if (Number(el.dataset.rowIndex) > index) {
            grid.insertBefore(rowEl, el);
            return;
        }
    }
    grid.appendChild(rowEl);
}

/* 解除隐藏、赋 src 并绑定主图淡入标记（底下的模糊占位图见 photo-card 的 --photo-blur）：
   缓存命中立即标记，否则挂一次性 load；先判就绪再挂监听，避免漏掉已完成的图片。
   AVIF→webp 兜底换源后触发的仍是首个 load，标记不会丢 */
function prepareItemImage(item) {
    item.classList.remove('is-hidden');
    const img = itemImage(item);
    if (!img) return;
    if (img.dataset.src && !img.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
    }
    markImageLoaded(img);
}

/* 逐张淡入：同一行内 60ms 一张；跨行由渲染队列控制，不会多行同时建立。
   已渲染过的卡片（跨档重排复用）不再重播入场 */
function revealItems(grid, items, instant) {
    const gen = stateOf(grid).gridGen || 0;
    items.forEach((item, i) => {
        if (item.classList.contains('is-revealed')) return;
        if (instant || prefersReducedMotion()) {
            item.classList.add('is-revealed');
            return;
        }
        setTimeout(() => {
            if ((stateOf(grid).gridGen || 0) !== gen || !item.isConnected) return;
            requestAnimationFrame(() => {
                if ((stateOf(grid).gridGen || 0) !== gen || !item.isConnected) return;
                requestAnimationFrame(() => {
                    if ((stateOf(grid).gridGen || 0) !== gen || !item.isConnected) return;
                    item.classList.add('is-revealed');
                });
            });
        }, i * REVEAL_STAGGER);
    });
}

/* 读取网格上的浮点加载策略配置（如 rowLoadRatio） */
function gridFloat(grid, key, fallback) {
    const value = parseFloat(grid.dataset[key]);
    return Number.isFinite(value) ? value : fallback;
}

/* 行内水平间距（缓存）：优先读行容器 columnGap；行容器尚未创建（首批）时读网格自身 rowGap——
   两者由同一条 CSS gap 声明驱动，避免行容器出现前回退到错误默认值导致行宽计算偏差 */
function getRowGap(grid) {
    if (stateOf(grid).gap) return stateOf(grid).gap;
    const rowEl = grid.querySelector('.masonry-row');
    let g = rowEl ? parseFloat(getComputedStyle(rowEl).columnGap) : 0;
    if (!g) g = parseFloat(getComputedStyle(grid).rowGap);
    // 只缓存真实读取值、不臆造兜底：CSS 恒声明 gap 0.5em，读取失败时按 0
    // 参与本次排布且不缓存（下次调用重读）——此前 8px 兜底与样式表脱钩、
    // 根字号/间距改动后行宽错档（2026-10-18）
    stateOf(grid).gap = g || 0;
    return stateOf(grid).gap;
}

/* 行基准档位判定（CSS 档位名 → 数值等级 0–3）：
   xs=超窄屏 ≤500px（每行 1–2 张：3:2 横构图独占或与竖构图同行）、
   sm=窄屏 501-768px（每行 2 张 3:2 基准）、md=中屏 769-1000px（每行 3 张 3:2 基准）、
   lg=宽屏 >1000px（每行 4 张 3:2 基准）
   档位信号唯一源在样式表（_base.scss）：--layout-tier 基础档位、--layout-tier-exit
   为已越过的最高出口档位（520/788/1020 对应 sm/md/lg）；读取统一走
   breakpoints.readLayoutTiers(true)（保留 xs 档），JS 只读不持有阈值；
   升档需 exitTier > stateOf(grid).tier，降档随基础档位立即生效；返回档位是否变化。
   iPad Safari 旋转后 JS matchMedia/clientWidth 可能永久陈旧——这里不查询
   matchMedia，改由 orientationchange/screen.orientation 触发重排（见 initMasonryResize） */
function updateTier(grid) {
    const { tier: baseTier, exit } = readLayoutTiers(true);
    let tier = baseTier;
    if (stateOf(grid).tier != null && tier > stateOf(grid).tier && exit <= stateOf(grid).tier) {
        tier = stateOf(grid).tier;
    }
    const changed = tier !== stateOf(grid).tier;
    stateOf(grid).tier = tier;
    return changed;
}






/* 应用行布局：每张盒子严格按自身比例（自然行高下恰好铺满，无裁切）
   ragged 行（真正的最后一行）默认不吸收余量、按自然宽度排列、右侧留白；
   判定铺满的 ragged 行（row.fill）与普通行一样由末张吸收取整余量 */
function applyRows(items, rows, ratios, W, gap, border2) {
    rows.forEach((row) => {
        let remaining = W;
        for (let k = 0; k < row.count; k++) {
            const idx = row.start + k;
            const item = items[idx];
            if (!item) continue;
            // 缓存 img 引用（resize 逐帧调用时避免每项子树查询）
            const img = itemImage(item);
            if (!img) continue;
            if (item.style.marginRight) item.style.marginRight = ''; // 清除任何残留的 inline margin（防止历史版本遗留导致行超宽换行）
            const imgW = rowCellWidth(row, k, remaining, ratios[idx], row.h, border2);
            // 非吸收项按「实际渲染宽度」扣减，避免误差累积导致行宽超过容器而换行留白
            if (!rowCellAbsorbs(row, k)) {
                remaining -= (imgW + border2) + gap;
            }
            img.style.width = imgW + 'px';
            img.style.height = Math.round(row.h) + 'px';
        }
    });
}

/* 容器可用宽度：向下取整并留 2px 安全余量
   （吸收滚动条出现、小数边框等造成的实际行宽波动，杜绝行末作品被挤到下一行） */
function getGridWidth(grid) {
    return Math.max(1, Math.floor(grid.getBoundingClientRect().width) - 2);
}

/* 卡片左右边框总宽（行宽计算需扣除，防止换行） */
function getCardBorder(grid) {
    if (stateOf(grid).cardBorder) return stateOf(grid).cardBorder;
    const card = grid.querySelector('.photo-card');
    if (!card) return 2;
    const style = getComputedStyle(card);
    const b = parseFloat(style.borderLeftWidth) || 0;
    stateOf(grid).cardBorder = b * 2;
    return stateOf(grid).cardBorder;
}

/* 卡片上下边框总高：绝对定位行的 top/整页高度必须包含它，
   否则每行少算 2px、行距随行号累积偏移（2026-10-31） */
function getCardBorderV(grid) {
    if (stateOf(grid).cardBorderV) return stateOf(grid).cardBorderV;
    const card = grid.querySelector('.photo-card');
    if (!card) return 0;
    const style = getComputedStyle(card);
    const top = parseFloat(style.borderTopWidth) || 0;
    const bottom = parseFloat(style.borderBottomWidth) || 0;
    stateOf(grid).cardBorderV = top + bottom;
    return stateOf(grid).cardBorderV;
}

/* ===== 视口锚点：宽度变化/重排后保持视口内内容位置稳定 ===== */

/* 记录当前视口内最上方已渲染作品及其视口偏移；无可见行时返回 null */
function captureAnchor(grid) {
    const items = stateOf(grid).shownItems;
    if (!items || items.length === 0) return null;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    let best = null;
    for (const item of items) {
        if (!item.isConnected) continue;
        const r = item.getBoundingClientRect();
        if (r.bottom <= 0 || r.top >= vh) continue;
        if (!best || r.top < best.top) best = { item, top: r.top };
    }
    return best;
}

/* 按新行计划把锚点作品放回原视口偏移（虚拟化行是绝对定位，直接滚动补偿；
   跨档重排的视觉过渡由 rebuildForPlanChange 的 FLIP 负责） */
function restoreAnchor(grid, anchor) {
    if (!anchor || !anchor.item || !stateOf(grid).planItems.includes(anchor.item)) return;
    // 网格顶部仍在视口内时不补偿：保留页头/筛选栏位置，避免 resize 后把页头滚出屏幕
    // （只有用户已滚进网格、视口内内容可能被上移时才做锚点回放）
    if (grid.getBoundingClientRect().top >= 0) return;
    const idx = stateOf(grid).planItems.indexOf(anchor.item);
    const rowIdx = rowIndexForItem(grid, idx);
    if (rowIdx < 0) return;
    const gridTop = grid.getBoundingClientRect().top + window.scrollY;
    const target = gridTop + stateOf(grid).rowLayout[rowIdx].top - anchor.top;
    if (Math.abs(target - window.scrollY) >= 1) {
        window.scrollTo({ top: Math.max(0, target), behavior: 'auto' });
    }
}

function rowIndexForItem(grid, idx) {
    const plan = stateOf(grid).plan || [];
    for (let i = 0; i < plan.length; i++) {
        const row = plan[i];
        if (idx >= row.start && idx < row.start + row.count) return i;
    }
    return -1;
}

/* ===== resize：逐帧重排（rAF 节流），布局实时跟随窗口宽度 ===== */
export function initMasonryResize() {
    if (!resizeBound) {
        resizeBound = true;
        const getGrid = () => document.getElementById('masonry-grid');
        // 延迟重判定时器（debounce：新 resize 到来时重置——连续缩放/地址栏伸缩
        // 不再堆积数十个定时器；每个只触发一次幂等的重排）
        let delayTimers = [];
        const relayoutAfterViewportChange = () => {
            const grid = getGrid();
            if (!grid || !stateOf(grid).plan) return;
            scheduleRelayout(grid);
            // 旋转完成后 iPad Safari 不再派发 resize（且 JS matchMedia 评估可能
            // 陈旧）——延迟重判补上最终档位；档位本身由 CSS 变量提供
            delayTimers.forEach(clearTimeout);
            delayTimers = [300, 800].map((ms) => setTimeout(() => {
                const g = getGrid();
                if (g && stateOf(g).plan) scheduleRelayout(g);
            }, ms));
        };
        window.addEventListener('resize', relayoutAfterViewportChange);
        // 旋转信号补充：orientationchange 与 screen.orientation 统一经
        // breakpoints.onOrientationChange 订阅（覆盖 iPad Safari 旋转后 resize
        // 不派发的场景）；档位值仍只从 --layout-tier / --layout-tier-exit 读取
        onOrientationChange(relayoutAfterViewportChange);
    }

    // 滚动窗口更新：rAF 节流；SPA 换页后读取当前文档中的网格（旧网格已脱离文档）
    if (!windowBound) {
        windowBound = true;
        window.addEventListener('scroll', () => {
            if (windowRaf) return;
            windowRaf = requestAnimationFrame(() => {
                windowRaf = 0;
                const grid = document.getElementById('masonry-grid');
                if (grid && grid.isConnected) updateRowsOnScroll(grid);
            });
        }, { passive: true });
    }
}

/* rAF 节流：每帧最多重排一次 */
function scheduleRelayout(grid) {
    if (stateOf(grid).rafPending) return;
    stateOf(grid).rafPending = true;
    requestAnimationFrame(() => {
        stateOf(grid).rafPending = false;
        relayout(grid);
    });
}

/* 宽度变化：同档位只按新宽度重算行高与行容器 top（行成员冻结）；
   跨档位重新规划整组行并对视口内作品做 FLIP，锚点补偿滚动位置 */
function relayout(grid) {
    if (!grid || !stateOf(grid).plan || !stateOf(grid).rowLayout) return;
    if (stateOf(grid).restartPromise) return; // 筛选重启在即：按新集合统一重排，避免在旧集合上白算

    const W = getGridWidth(grid);
    const modeChanged = updateTier(grid);
    // 宽度与档位均未变（延迟重判/高度变化触发的大量幂等重排）：跳过全量
    // 样式写回；但视口高度可能已变（全屏/F11/拖窗口下边缘），仍需按新视口
    // 补新露出的行，不能直接 return
    if (!modeChanged && stateOf(grid).lastW === W) {
        updateRowsOnScroll(grid);
        return;
    }

    if (modeChanged) {
        rebuildForPlanChange(grid);
        return;
    }

    const anchor = captureAnchor(grid);
    computeRowLayout(grid, stateOf(grid).plan);
    setGridHeight(grid);
    applyRenderedRows(grid);
    restoreAnchor(grid, anchor);
    updateRowsOnScroll(grid);
}

/* 已渲染行按当前宽度缩放：行不变，只更新 top 与行内图片尺寸 */
function applyRenderedRows(grid) {
    stateOf(grid).renderedRows.forEach((rowEl, rowIndex) => {
        const row = stateOf(grid).plan[rowIndex];
        const layout = stateOf(grid).rowLayout[rowIndex];
        if (!row || !layout) return;
        rowEl.style.top = layout.top + 'px';
        const items = Array.from(rowEl.children).filter((el) => el.classList.contains('masonry-item'));
        const ratios = items.map((item) => stateOf(grid).ratios.get(item) || DEFAULT_RATIO);
        applyRows(items, [{ start: 0, count: row.count, h: layout.h, ragged: row.ragged, fill: row.fill }], ratios,
            stateOf(grid).lastW, stateOf(grid).gap, stateOf(grid).border2);
    });
}

/* ===== 跨档位重排 FLIP ===== */
/* FLIP 几何/动画/临时行收尾见 masonry-flip.js；重建行计划由本模块编排
   （rebuildForPlanChange 调用捕获 → 重建 → Invert/Play，2026-12-07 拆出） */

/* 清空行容器并按当前集合重建整组行计划（跨档重建与筛选重启共用）：
   items 非空时替换筛选集合；resetRevealed 供筛选重启重置入场标记。
   调用方负责代次递增、FLIP 捕获与重建后的渲染/锚点步骤 */
function rebuildPlanState(grid, { items = null, resetRevealed = false } = {}) {
    clearRenderQueue(grid);
    flattenRows(grid);
    grid.querySelectorAll('.masonry-item').forEach((item) => {
        item.classList.add('is-hidden');
        if (resetRevealed) item.classList.remove('is-revealed');
    });
    stateOf(grid).renderedRows.clear();
    stateOf(grid).shownItems = [];
    stateOf(grid).shownSet = new Set();
    if (items) stateOf(grid).planItems = items;
    stateOf(grid).plan = buildPlan(grid);
    setGridHeight(grid);
}

/* 行计划整体重建（跨档位 / 比例校正）：拆行回到隐藏池、重新规划、按当前视口窗口渲染。
   已渲染过的卡片保留已加载的 src 与 is-revealed（重排后不闪、不重播淡入）；
   重建前后对视口内可见作品做 FLIP（滑出视口的作品临时保留）；新进入视口的
   作品按旧行计划矩形参与 FLIP，从原布局位置移入而不是浮现；锚点滚动补偿保留 */
function rebuildForPlanChange(grid) {
    if (stateOf(grid).restartPromise) return; // 筛选重启会按更新后的比例重建，无需插队
    clearTransientRelease(grid); // 上一轮临时行收尾作废（不能误删重建后的新行）
    // 旧行计划几何 + 旧视口矩形都快照后再重建：前者供新进入视口的卡片
    // 反推旧位置，后者供重建前可见卡片 FLIP；两者都基于清理后的布局位置
    const geom = capturePlanGeometry(grid);
    const flip = captureFlipRects(grid);
    const anchor = captureAnchor(grid);
    stateOf(grid).gridGen = (stateOf(grid).gridGen || 0) + 1; // 作废旧批次的淡入计时器
    rebuildPlanState(grid);
    restoreAnchor(grid, anchor);
    // 重建后按视口补行（instant：不让已看过的照片再淡一次），再交回滚动补载
    renderVisibleRows(grid, true);
    if (flip) {
        const oldVisible = new Set(flip.items);
        // 重建前可见、重建后落入视口外的作品：临时渲染其新行参与 FLIP
        const leavingRows = new Set();
        flip.items.forEach((item) => {
            if (stateOf(grid).shownSet.has(item)) return; // 新视口行已渲染（含留在视口内的 FLIP 项）
            const idx = stateOf(grid).planItems.indexOf(item);
            if (idx < 0) return;
            const rowIdx = rowIndexForItem(grid, idx);
            if (rowIdx >= 0) leavingRows.add(rowIdx);
        });
        const transient = [...leavingRows];
        transient.forEach((rowIdx) => renderRow(grid, rowIdx, true));
        // 新进入视口的作品：旧行计划矩形作为 FLIP 起点（重建前未渲染也有位置），
        // 从原布局位置移入；查不到旧位置时保持直接出现
        const range = viewportRowRange(grid);
        if (range) {
            for (let r = range.start; r < range.end; r++) {
                const row = stateOf(grid).plan[r];
                if (!row) continue;
                for (let k = row.start; k < row.start + row.count; k++) {
                    const item = stateOf(grid).planItems[k];
                    if (!item || oldVisible.has(item) || item.classList.contains('is-hidden')) continue;
                    const oldRect = itemRectInPlan(geom, item);
                    if (!oldRect) continue;
                    flip.items.push(item);
                    flip.rects.push(oldRect);
                }
            }
        }
        flipRebuild(grid, flip);
        scheduleTransientRelease(grid, transient, viewportRowRange);
    }
    updateRowsOnScroll(grid);
}

/* ===== 行容器拍平（行计划重建 / 筛选重启共用） ===== */

/* 将行容器拍平：所有作品（含隐藏的）回到网格直属子级——
   后续重建只重排当前集合，隐藏项必须留在 DOM 里供再次筛选/重置。
   【顺序关键】行内作品必须插到第一个游离项之前（appendChild 到末尾会把
   行内作品挪到游离项之后，破坏展示顺序——筛选切换后作品乱序的根因） */
function flattenRows(grid) {
    const firstStray = grid.querySelector(':scope > .masonry-item');
    grid.querySelectorAll('.masonry-row').forEach((row) => {
        while (row.firstChild) {
            if (firstStray) grid.insertBefore(row.firstChild, firstStray);
            else grid.appendChild(row.firstChild);
        }
        row.remove();
    });
}

/* 深层 ?p= 恢复：把目标作品所在行直接渲染进 DOM（instant），
   由调用方滚入视口后打开灯箱。目标不在当前筛选集合时静默返回。
   同步渲染 + 等待筛选重启稳定，无需再按行逐步揭示 */
export async function revealUpToItem(grid, item) {
    if (!grid || !item || !stateOf(grid).planItems) return;
    // 等待筛选重启稳定（重启期间 plan/行号会变）；此前的 for(attempt<3)
    // 每条路径都 return，重试语义并不存在，直接顺序执行即可
    while (stateOf(grid).restartPromise) {
        await stateOf(grid).restartPromise;
        if (grid !== document.getElementById('masonry-grid')) return;
    }
    if (grid !== document.getElementById('masonry-grid')) return;
    if (!stateOf(grid).planItems.includes(item)) return;
    const idx = stateOf(grid).planItems.indexOf(item);
    const rowIdx = rowIndexForItem(grid, idx);
    if (rowIdx < 0) return;
    renderRow(grid, rowIdx, true);
}
