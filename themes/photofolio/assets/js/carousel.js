/**
 * 首页轮播：最新的精选图，淡入淡出自动播放 + 右下角横条指示器
 * 图下同步切换标题/地点/日期图注；自动播放始终由 JS 定时器驱动
 */

// 模块级自动播放定时器：SPA 离开首页后轮播 DOM 被替换销毁，但闭包定时器
// 仍持有一整套 slide img 并每 5s 空转——重新进入非首页时清掉上一轮定时器，
// 释放闭包与解码位图（往返首页多次不再叠加）
let runningTimer = null;

// 页面可见性监听（模块级、随 initCarousel 拆线重挂）：标签页隐藏时定时器
// 被节流后仍会触发轮换——隐藏即停、可见恢复
//（对照系列页氛围粒子的停帧/续帧先例，2026-10-18）
let onVisibility = null;

// 邻居预取句柄（模块级）：SPA 换页/轮播销毁时必须取消，否则 idle 回调仍持有
// 已脱离文档的 slide img 并发起请求；同页重复导航也不能叠加多个回调
let neighborIdle = null;
let neighborTimer = null;
const SLIDE_TRANSITION_MS = 1200;

function cancelNeighborPrefetch() {
    if (neighborIdle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(neighborIdle);
    }
    if (neighborTimer !== null) clearTimeout(neighborTimer);
    neighborIdle = null;
    neighborTimer = null;
}

export function initCarousel() {
    // 拆线先于早退：换页后旧监听闭包持有已销毁轮播的整组 slide img（解码位图）
    cancelNeighborPrefetch();
    if (onVisibility) {
        document.removeEventListener('visibilitychange', onVisibility);
        onVisibility = null;
    }
    const carousel = document.getElementById('home-carousel');
    if (!carousel) {
        if (runningTimer) {
            clearInterval(runningTimer);
            runningTimer = null;
        }
        return;
    }

    // 自动播放间隔：hugo.toml [params].carouselInterval 经容器 data 属性传入
    //（0 = 禁用自动播放；未配置/非法值回退 5000ms；其余钳制最小 1200ms，与淡入淡出时长一致防重叠）
    const autoplayMs = parseInt(carousel.dataset.autoplayMs, 10);
    const AUTOPLAY_MS = Number.isNaN(autoplayMs) ? 5000 : (autoplayMs <= 0 ? 0 : Math.max(SLIDE_TRANSITION_MS, autoplayMs));
    // 进度条时长与自动播放间隔同步；禁用时进度条不再填充
    carousel.style.setProperty('--carousel-progress-duration', `${AUTOPLAY_MS > 0 ? AUTOPLAY_MS : 5000}ms`);
    if (AUTOPLAY_MS === 0) carousel.classList.add('no-autoplay');

    const slides = [...carousel.querySelectorAll('.carousel-slide')];
    const dotsEl = carousel.querySelector('.carousel-dots');
    const captionItems = [...carousel.querySelectorAll('.carousel-caption')];

    if (!slides.length || !dotsEl) return;

    let index = 0;

    // 轮播图懒加载：第 2+ 张为 data-src / data-srcset（首张保持 src/srcset + eager，
    // LCP 不受影响）——切换前确保目标已加载；左右邻居改到 requestIdleCallback
    // 中预取（1.5s 兜底），首屏不再同时拉 3 张 1920 图
    const slideImgs = slides.map((slide) => slide.querySelector('img'));
    const ensureLoaded = (i) => {
        const img = slideImgs[i];
        if (img && img.dataset.src && !img.src) {
            if (img.dataset.srcset) img.srcset = img.dataset.srcset;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.removeAttribute('data-srcset');
        }
    };

    const scheduleNeighborPrefetch = (i) => {
        cancelNeighborPrefetch();
        if (slides.length <= 1) return;
        const run = () => {
            neighborIdle = null;
            neighborTimer = null;
            ensureLoaded((i + 1) % slides.length);
            ensureLoaded((i - 1 + slides.length) % slides.length);
        };
        if (typeof window.requestIdleCallback === 'function') {
            neighborIdle = window.requestIdleCallback(run, { timeout: 1500 });
        } else {
            neighborTimer = setTimeout(run, 1000);
        }
    };

    function startAutoplay() {
        stopAutoplay();
        // 标签页隐藏时不启动（后台加载/恢复场景）：可见性恢复时经
        // visibilitychange 续播
        if (AUTOPLAY_MS > 0 && slides.length > 1 && !document.hidden) {
            runningTimer = setInterval(next, AUTOPLAY_MS);
        }
    }

    function stopAutoplay() {
        if (runningTimer) {
            clearInterval(runningTimer);
            runningTimer = null;
        }
    }

    // 标签页隐藏即停、可见且轮播仍挂载即恢复自动播放
    onVisibility = () => {
        if (document.hidden) {
            stopAutoplay();
            cancelNeighborPrefetch(); // 后台不预取邻居
        } else if (carousel.isConnected) {
            startAutoplay();
            scheduleNeighborPrefetch(index);
        }
    };
    document.addEventListener('visibilitychange', onVisibility);

    function goTo(i, force = false) {
        // 点击当前正在播放的项时，不重置、不暂停，保持正常轮播
        if (!force && i === index) return;
        index = (i + slides.length) % slides.length;
        // 目标立即加载；左右邻居空闲预取（首屏只发首图请求）
        ensureLoaded(index);
        scheduleNeighborPrefetch(index);
        // 当前 slide 语义：非激活图对读屏器隐藏、激活圆点 aria-current 标记
        slides.forEach((s, k) => {
            s.classList.toggle('active', k === index);
            s.toggleAttribute('aria-hidden', k !== index);
        });
        dots.forEach((d, k) => {
            d.classList.toggle('active', k === index);
            if (k === index) d.setAttribute('aria-current', 'true');
            else d.removeAttribute('aria-current');
        });
        captionItems.forEach((m, k) => {
            m.classList.toggle('is-active', k === index);
            m.toggleAttribute('aria-hidden', k !== index);
        });
        resetProgress();
        // 每次切换后重置自动播放计时器，确保每张图都有完整展示时间
        startAutoplay();
    }

    function next() { goTo(index + 1); }

    function resetProgress() {
        const activeFill = fills[index];
        fills.forEach(f => {
            f.style.animation = 'none';
        });
        // 强制同步样式中和（读 activeFill 自身而非祖先，Safari 才可靠地刷新后代动画状态）
        if (activeFill) {
            void activeFill.offsetWidth;
            activeFill.style.animation = '';
        }
    }

    // 创建进度条指示器：标题 + 进度条
    slides.forEach((slide, i) => {
        const img = slide.querySelector('img');
        const title = img ? img.alt : String(i + 1);
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', title);
        // 骨架 innerHTML 不含任何动态部分；照片标题（照片数据 alt，自由文本）
        // 经 textContent 写入——标题含 <>& 等字符若拼进 innerHTML 会被当标签/实体解析
        dot.innerHTML = `
            <span class="carousel-dot-title"></span>
            <span class="carousel-dot-bar"><span class="carousel-dot-fill"></span></span>
        `;
        dot.querySelector('.carousel-dot-title').textContent = title;
        dot.addEventListener('click', () => goTo(i));
        dotsEl.appendChild(dot);
    });
    const dots = [...dotsEl.children];
    const fills = dots.map(d => d.querySelector('.carousel-dot-fill'));

    // 延迟一帧初始化，确保 DOM 已完成布局、首屏图片开始加载后再启动动画与自动播放
    requestAnimationFrame(() => goTo(0, true));
}
