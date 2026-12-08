/**
 * 灯箱触屏滑动切图（独立模块；集成见 lightbox.js）
 *
 * - 图片区水平滑动切换照片：跟随手指拖动，位移超过 100px 提交切图
 *   （右滑上一张、左滑下一张），未达阈值回弹归位；
 *   提交后直接交棒 open() 的 slideStyle 管线——与左右箭头同款动画
 *   （12% 滑出 + 淡出，当前拖动位置平滑过渡到目标；背景在主图就绪后切换）；
 *   垂直滑动仍归窄屏抽屉展开/收起（水平接管前不拦截）
 * - 方向仲裁经 getVerdict 挂点驱动抽屉（见 lightbox-drawer.js dirVerdict）：
 *   未决期抽屉冻结、垂直交还、水平接管结束拖拽——抽屉在水平接管前
 *   从未移动，无回滚抖动、无左右/上下同时响应
 * - 滑动跟随与滑入动画共用主图 transform：提交后由 open() 的 slideStyle
 *   管线接管（内联过渡被覆盖），互不冲突
 */
import { prefersReducedMotion } from './utils.js';

export function initLightboxSwipe({ img, area, getGlow, onSwitch, isBlocked }) {
    if (!area) return { getVerdict: () => null, reset: () => {} };

    const SWIPE_TAKE_OVER = 20; // 滑动接管阈值 px（|dx| 且 |dx| > |dy|）——阈值过小
                               // 会在斜向手势（上下滑动带横向抖动）时误接管、与抽屉同时响应
    const SWIPE_ABANDON = 8;   // 垂直交还阈值 px（|dy| 且 |dy| > |dx|）——小阈值让
                               // 抽屉几乎立即接管纯垂直拖拽，未决期冻结无感
    const SWIPE_COMMIT = 100;  // 切图提交阈值 px

    let gesture = null; // { id, startX, startY, dx }
    // 方向仲裁结果（抽屉挂点，见 lightbox-drawer.js dirVerdict）：
    // null 未决（抽屉暂不响应）| 'horizontal' 已接管（抽屉结束拖拽）| 'vertical' 交还抽屉
    let verdict = null;
    const getVerdict = () => verdict;

    const applyFollow = (dx) => {
        img.style.transform = `translateX(${dx}px)`;
        const glow = getGlow();
        if (glow) glow.style.transform = `translateX(${dx}px) scale(2)`;
    };

    // 拖拽期间放开图片区裁剪：图片随手指越过面板区域完整显示（面板透明、
    // 文字在 DOM 后位浮于图片之上）；未达阈值回弹/垂直交还/复位时恢复
    const setOverflowVisible = (v) => { if (area) area.style.overflow = v ? 'visible' : ''; };

    // 回弹收尾监听槽位：回弹 0.2s 内 reset（打开/关闭）会清掉内联 transition、
    // transitionend 永不触发——残留收尾会在下次切图滑出的 transitionend 上
    // 提前恢复裁剪并清空过渡（幽灵监听，与 switch 各槽位同根因）
    let snapCleanup = null;

    const snapBack = () => {
        // 未达阈值：回弹归位（reduced-motion 直切）
        const reduced = prefersReducedMotion();
        const tr = reduced ? 'none' : 'transform var(--transition-micro)';
        // 无位移（键盘切图等非拖拽路径）时写入不产生过渡与 transitionend——
        // 直接同步收尾：否则幽灵监听残留，会在下次切换的滑出 transitionend 上
        // 提前恢复图片区裁剪
        const moved = img.style.transform !== '';
        img.style.transition = tr;
        const glow = getGlow();
        if (glow) glow.style.transition = tr;
        img.style.transform = '';
        // 接管可能发生在旧图滑出（opacity 已在 0.25s 内写向 0）期间；
        // transition:none 会把 opacity 落到 0，回弹必须恢复主图可见
        img.style.opacity = '1';
        if (glow) glow.style.transform = 'scale(2)';
        const cleanup = () => {
            snapCleanup = null;
            img.style.transition = '';
            if (glow) glow.style.transition = '';
            setOverflowVisible(false); // 回弹归位：恢复图片区裁剪
            img.removeEventListener('transitionend', onCleanup);
        };
        // 只认主图自身的 transform 收尾：不过滤会消费切图管线自己的
        // transitionend，把刚写入的滑入过渡清掉、新图直接跳入（2026-11-14）
        const onCleanup = (e) => {
            if (e.target !== img || e.propertyName !== 'transform') return;
            cleanup();
        };
        if (snapCleanup) img.removeEventListener('transitionend', snapCleanup);
        if (reduced || !moved) cleanup();
        else img.addEventListener('transitionend', snapCleanup = onCleanup);
    };

    area.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || gesture) return; // 单指触屏；已有候选时忽略后续手指
        if (isBlocked && isBlocked()) return; // 主图缩放中：单指/双指归 magnify 模块
        verdict = null; // 新手势：方向重新仲裁
        gesture = {
            id: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            dx: 0
        };
    }, true);

    // move/up 统一挂 window 捕获监听：候选期抽屉可能把指针捕获到 lightbox
    // （其后事件不再经过 area），window 为共同祖先、必然收到
    const onWinMove = (e) => {
        if (!gesture || e.pointerId !== gesture.id) return;
        if (verdict === 'horizontal') {
            gesture.dx = e.clientX - gesture.startX;
            applyFollow(gesture.dx);
            return;
        }
        const dx = e.clientX - gesture.startX;
        const dy = e.clientY - gesture.startY;
        if (Math.abs(dx) > SWIPE_TAKE_OVER && Math.abs(dx) > Math.abs(dy)) {
            // 切图动画/主图加载/缩放中禁止接管（2026-11-10 审查 #18）：放弃本次
            // 手势、不触碰主图与图片区裁剪，让 switch 的在途滑出/加载自行完成；
            // pointerdown 已拦截新起手，这里兜住「手势先起手、随后开始切图」
            if (isBlocked && isBlocked()) {
                gesture = null;
                verdict = null;
                return;
            }
            // 水平接管：跟随手指；后设的指针捕获覆盖抽屉对 lightbox 的捕获
            gesture.dx = dx;
            verdict = 'horizontal';
            try { area.setPointerCapture(e.pointerId); } catch (err) { /* 指针已释放/合成事件 */ }
            img.style.transition = 'none';
            setOverflowVisible(true); // 拖拽越过面板区域不裁剪（面板文字浮于图片之上）
            applyFollow(dx);
        } else if (Math.abs(dy) > SWIPE_ABANDON && Math.abs(dy) > Math.abs(dx)) {
            gesture = null; // 垂直意图：交还抽屉（抽屉随即照常跟随）
            verdict = 'vertical';
            setOverflowVisible(false); // 未水平接管：恢复裁剪
        }
    };

    const onWinUp = (e) => {
        if (!gesture || e.pointerId !== gesture.id) return;
        const dx = gesture.dx;
        const takenOver = verdict === 'horizontal';
        gesture = null;
        verdict = null; // 手势结束：方向仲裁复位
        if (!takenOver) return;
        if (Math.abs(dx) >= SWIPE_COMMIT) {
            // 右滑 = 上一张（新图从左进入）；滑出动画与左右箭头同款，
            // 由 open() 的 slideStyle 从当前拖动位置过渡到 12% 目标——
            // 拖动位移随 dx 传出（slideStyle 的显式过渡起点，双相提交）
            onSwitch(dx > 0 ? -1 : 1, dx);
        } else {
            snapBack();
        }
    };

    window.addEventListener('pointermove', onWinMove, true);
    window.addEventListener('pointerup', onWinUp, true);
    window.addEventListener('pointercancel', onWinUp, true);

    // 灯箱关闭/打开前复位：作废在途手势与内联 transform/transition 残留——
    // 拖动中关闭（如 Escape）会把图片停在中断的位移上，首开路径不重置
    // transform，下次打开图片错位
    const reset = () => {
        gesture = null;
        verdict = null;
        // 摘除在途回弹收尾监听（其 transitionend 已随内联 transition 清除而不会触发）
        if (snapCleanup) {
            img.removeEventListener('transitionend', snapCleanup);
            snapCleanup = null;
        }
        img.style.transition = '';
        img.style.transform = '';
        const glow = getGlow();
        if (glow) {
            glow.style.transition = '';
            glow.style.transform = 'scale(2)';
        }
        setOverflowVisible(false); // 恢复图片区裁剪（拖动中关闭/重开的残留）
    };

    // snapBack 导出供 lightbox.js 复用：单照片集合下滑动提交无可切换目标，
    // open() 不执行——走回弹动画归位（原地 reset 会瞬间跳回）
    return { getVerdict, reset, snapBack };
}
