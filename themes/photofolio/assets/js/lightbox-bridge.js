/**
 * 灯箱关闭桥（极薄模块）：page-transition 不能静态 import lightbox.js，
 * 否则懒加载拆分失效。
 *
 * 用 window CustomEvent 而不是模块级函数或全局属性：核心 bundle 与按需
 * 加载的灯箱入口各自打包，模块实例互不相通；事件经 window 同步派发，跨
 * bundle 可达，且不占用全局属性、允许后续多监听（2026-12-07 替换旧的
 * window.__MimoLightboxClose 函数注册）。
 */
export const LIGHTBOX_CLOSE_EVENT = 'pf:lightbox-close';

export function requestLightboxClose() {
    window.dispatchEvent(new CustomEvent(LIGHTBOX_CLOSE_EVENT, {
        detail: { keepUrl: true }
    }));
}
