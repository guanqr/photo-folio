/**
 * 灯箱主图展示源（独立模块；集成见 lightbox-switch.js）
 *
 * - 窄屏（≤1000px）用降档宽度（photo.srcNarrow），宽屏用全宽（photo.src）；
 *   必须在赋值时求值而非 open 时固化——灯箱打开期间视口可能跨过断点
 *   （进入全屏/拉宽窗口/旋转屏幕），固化值会让当前照片停在窄版；主图显示
 *   尺寸又受自然尺寸封顶，窄版在放大的全屏里无法随之铺满，而辉光层按容器
 *   铺满——形成「辉光全屏、主图仍小」的错位（2026-11-04）
 * - 展示源升级只升不降——已载入的大图在窄窗口中同样受容器约束、观感一致，
 *   回退只会多一次下载。升级失败回退原窄版（多为 CDN 临时异常），AVIF→WebP
 *   兜底在途时不回退（捕获阶段已改写 src）；生命周期组由调用方共享的
 *   lifecycle 管理，open/close 的 begin() 统一作废（2026-12-07 自
 *   lightbox-switch.js 拆出）
 */
import { imageWidth } from './utils.js';

const UPGRADE_GROUP = 'upgrade';

export function initLightboxDisplaySrc({
    img, narrowQuery, lifecycle, isActive, canRefresh, getPhoto
}) {
    const displaySrc = (photo) => (narrowQuery.matches && photo.srcNarrow) || photo.src;

    // 当前已赋给 <img> 的全尺寸源（升级判定用；缩放浮现阶段的缩略图、
    // 全尺寸加载失败后保留的缩略图都不计入，保持空串）
    let currentSrc = '';

    const setMainSrc = (photo) => {
        currentSrc = displaySrc(photo);
        img.src = currentSrc;
    };

    // 展示源升级：只升不降。浏览器在新图解码期间保留旧像素（无空白），
    // 解码完成才按新自然尺寸重排；失败回退原窄版，避免把已显示的主图
    // 换成破图。AVIF→WebP 兜底在途时不回退（捕获阶段已改写 src），
    // 重挂错误监听等待兜底结果（同 lightbox-backdrop 口径）
    function upgradeMainSrc(photo) {
        const desired = displaySrc(photo);
        if (imageWidth(desired) <= imageWidth(currentSrc)) return;
        const revertTo = currentSrc;
        lifecycle.clear(UPGRADE_GROUP);
        currentSrc = desired;
        // 清除上一张照片遗留的 AVIF 兜底标记（img 元素跨照片复用）：否则本次
        // 首次错误会被误判为「兜底在途」，跳过回退
        delete img.dataset.avifRetry;
        img.src = desired;
        const onLoad = () => { lifecycle.clear(UPGRADE_GROUP); };
        const onError = () => {
            if (!lifecycle.has(UPGRADE_GROUP)) return; // 切图/关闭/新一轮升级已作废
            if (img.dataset.avifRetry) {
                delete img.dataset.avifRetry;
                // 同一组内补挂 error；onLoad 仍在组内
                lifecycle.listen(UPGRADE_GROUP, img, 'error', onError, { once: true });
                return;
            }
            lifecycle.clear(UPGRADE_GROUP);
            // 换源期间已切图/关闭：currentSrc 已被其它来源覆盖，不再回退
            if (currentSrc !== desired) return;
            currentSrc = revertTo;
            img.src = revertTo;
        };
        lifecycle.listen(UPGRADE_GROUP, img, 'load', onLoad, { once: true });
        lifecycle.listen(UPGRADE_GROUP, img, 'error', onError, { once: true });
    }

    // 当前照片展示源重估（窄屏断点变化触发）：进入全屏/拉宽窗口/旋转屏幕后
    // 视口跨过 1000px 断点时，把打开时固化的窄版源换为全宽大图。加载/切图/
    // 缩放进行中不换源（各自收尾路径会补调）；缩略图占位阶段（currentSrc 为
    // 空）不升级——全尺寸加载失败时保留缩略图的既有行为（2026-11-04）
    function refresh() {
        if (!isActive()) return;
        if (!canRefresh() || !currentSrc) return;
        const photo = getPhoto();
        if (!photo) return;
        upgradeMainSrc(photo);
    }

    // 视口跨过窄屏断点（进入全屏/拉宽窗口/旋转屏幕）时重估当前照片展示源：
    // 灯箱壳与入口随首次打开注入一次，监听随页面生命周期存在（SPA 换页保留
    // 灯箱与骨架，无需清理）
    narrowQuery.addEventListener('change', refresh);

    return {
        displaySrc,
        setMainSrc,
        currentSrc: () => currentSrc,
        // 新照片打开前清空展示源槽位（缩略图阶段不计入，见 currentSrc 注释）
        reset: () => { currentSrc = ''; },
        refresh
    };
}
