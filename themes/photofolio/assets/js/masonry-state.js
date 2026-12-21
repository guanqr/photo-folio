/**
 * 瀑布流网格状态（WeakMap 单源；集成见 masonry.js）
 *
 * - 每个网格一个状态对象，集中保存行计划、渲染队列、档位、筛选重启等字段；
 *   不再把 `grid._plan` / `grid._planItems` 等下划线属性挂在 DOM 元素上
 * - WeakMap 键为网格元素：SPA 换页移除旧网格后状态随 GC 回收，不会跨页泄漏
 * - 状态注册表经全局 Symbol 共享：页面级入口（list / lightbox）由 esbuild
 *   分别打包，模块级 WeakMap 会各持一份、跨入口读不到同一网格状态；全局
 *   Symbol 保证 list 写入与 lightbox 读取命中同一注册表（2026-12-07 实测
 *   深链因双份 WeakMap 失效后修正）
 * - 内部模块（masonry.js / masonry-flip.js / masonry-filter.js）经
 *   getMasonryState(grid) 读写完整状态；外部模块只使用下面四个只读方法
 *  （planItems / gridGen / restartPromise / origOrder），不直接触碰状态对象
 * - initMasonryState 重入同一网格时保留 origOrder（其基准必须在任何行容器
 *   创建前捕获，不能因重入丢失）；其余字段重新初始化（2026-12-07 全量迁移）
 */

// 全局 Symbol 注册表：跨页面入口 bundle 共用一个 WeakMap（见头注释）
const STATE_REGISTRY = Symbol.for('pf.masonryStates');
const states = globalThis[STATE_REGISTRY] || (globalThis[STATE_REGISTRY] = new WeakMap());

function createState() {
    return {
        // 行计划与测量（未初始化时保持 null，与旧 grid._* 未赋值语义一致）
        plan: null,
        rowLayout: null,
        planHeight: 0,
        planItems: null,
        ratios: null,
        cardBorder: 0,
        cardBorderV: 0,
        border2: 0,
        borderV: 0,
        captionH: null,
        gap: 0,
        planMinRatio: 0,
        tier: null,
        lastW: 0,
        // 渲染 / 渐进加载
        shownItems: [],
        shownSet: new Set(),
        renderedRows: new Map(),
        renderQueue: [],
        queuedRows: new Set(),
        queueTimer: null,
        windowPaused: false,
        gridGen: 0,
        // FLIP / 筛选重启
        origOrder: null,
        restartPromise: null,
        rafPending: false,
        flipCleanupBound: false,
        flipCleanupTimer: null,
        transientReleaseTimer: null
    };
}

// 建立/重置状态；同一网格重入时保留原始展示顺序基准与一次性监听标记，
// 并清掉旧状态仍在排队的定时器（不能只替换对象，否则旧回调会落到新状态上）
export function initMasonryState(grid) {
    const prev = states.get(grid);
    if (prev) {
        if (prev.queueTimer) clearTimeout(prev.queueTimer);
        if (prev.flipCleanupTimer) clearTimeout(prev.flipCleanupTimer);
        if (prev.transientReleaseTimer) clearTimeout(prev.transientReleaseTimer);
    }
    const state = createState();
    state.origOrder = prev ? prev.origOrder : null;
    state.flipCleanupBound = prev ? prev.flipCleanupBound : false;
    states.set(grid, state);
    return state;
}

export function getMasonryState(grid) {
    return grid ? (states.get(grid) || null) : null;
}

function ensureState(grid) {
    let state = states.get(grid);
    if (!state) {
        state = createState();
        states.set(grid, state);
    }
    return state;
}

/* ===== 跨模块只读契约（外部模块只 import 这些） ===== */

export function getPlanItems(grid) {
    const state = states.get(grid);
    return state ? state.planItems : null;
}

export function getGridGeneration(grid) {
    const state = states.get(grid);
    return state ? state.gridGen : 0;
}

export function getRestartPromise(grid) {
    const state = states.get(grid);
    return state ? state.restartPromise : null;
}

export function getOriginalOrder(grid) {
    const state = states.get(grid);
    return state ? state.origOrder : null;
}

// archive-filter 的异常兜底：masonry 未初始化时由筛选模块补齐原始顺序
export function setOriginalOrder(grid, order) {
    ensureState(grid).origOrder = order;
}
