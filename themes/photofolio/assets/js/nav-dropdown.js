/**
 * 导航下拉菜单（「作品」子导航）
 * - 窄屏：手风琴——点击父项展开/收起（sub-open），同一时间只允许展开一个；
 *   展开一个子菜单时自动收起其他已展开项；收起菜单时由 resetSubMenus 重置
 * - 桌面：hover-ready 门控悬停展开——防触屏粘性 :hover 从窄屏带到宽屏后误展开；
 *   进入宽屏时禁用门控，首次真实鼠标移动（pointermove）或键盘聚焦（focusin）后恢复
 * - 跨断点进入宽屏时自动重置展开态与门控（避免回到窄屏时菜单残留打开）
 */
import { BP_DESKTOP_MIN, onOrientationChange } from './breakpoints.js';

// 待命恢复 hover-ready 的监听：pointermove/focusin 共用 AbortController，
// 任一触发即作废另一个，跨断点不残留 once 监听（旧写法只把变量置空，
// 另一目标上的监听仍挂着，下一次进入宽屏时无法摘除、随断点累积）
let armController = null;

export function initNavDropdown() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;

    // 桌面断点单源（见 breakpoints.js BP_DESKTOP_MIN，与样式表 max-width: 768px
    // 严格互补——平板竖屏恰为 768px，两态重叠会致手风琴点不开）
    const mqDesktop = window.matchMedia(`(min-width: ${BP_DESKTOP_MIN}px)`);
    // 纯触屏设备（无悬停能力）：桌面模式也允许点击切换——悬停展开依赖
    // hover-ready 武装（首次 pointermove），iPad 点按可能不产生 pointermove、
    // 门控永不武装，下拉点不开
    const touchOnly = window.matchMedia('(hover: none) and (pointer: coarse)');

    // aria-expanded 同步：sub-open 切换与键盘聚焦路径（桌面悬停展开不受焦点
    // 事件驱动、无法同步——读屏器可经 :focus-within 展开后 Tab 进入子项）
    const syncExpanded = (parent) => {
        const li = parent.closest('li');
        parent.setAttribute('aria-expanded', li.classList.contains('sub-open') ? 'true' : 'false');
    };

    // 窄屏手风琴展开高度：读内容真实高度写入 --nav-dropdown-h，取代固定的
    // 10em 上限（子项增减/换行都自适应；2026-12-07）
    const measurePanel = (li) => {
        const dropdown = li.querySelector(':scope > .nav-dropdown');
        const inner = dropdown && dropdown.querySelector('.nav-dropdown-inner');
        if (!dropdown || !inner) return;
        dropdown.style.setProperty('--nav-dropdown-h', `${inner.scrollHeight}px`);
    };

    const toggleSubMenu = (el) => {
        const li = el.closest('li');
        if (!li.classList.contains('sub-open')) {
            resetSubMenus(nav); // 互斥：展开新项前收起其他
            measurePanel(li); // 先量高度再展开，max-height 过渡有终点
        }
        li.classList.toggle('sub-open');
        syncExpanded(el);
    };

    // 窄屏手风琴 / 触屏桌面点击：切换子导航展开态
    nav.querySelectorAll('.nav-parent').forEach((el) => {
        el.addEventListener('click', () => {
            if (mqDesktop.matches && !touchOnly.matches) return; // 桌面鼠标：悬停展开，点击不处理
            toggleSubMenu(el);
        });
        // 键盘：Enter/Space 与点击同管线切换（桌面鼠标模式下点击被悬停路径
        // 接管、键盘仍需可用），Escape 收起并保持焦点在父项
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                el.closest('li').classList.remove('sub-open');
                syncExpanded(el);
                return;
            }
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            toggleSubMenu(el);
        });
    });

    // 视口/方向变化后重测已展开项（换行或字号变化会改变内容高度）
    const remeasureOpen = () => {
        nav.querySelectorAll('.has-dropdown.sub-open').forEach(measurePanel);
    };
    window.addEventListener('resize', remeasureOpen);
    onOrientationChange(remeasureOpen);

    // 焦点进出同步 aria-expanded（span 聚焦 → :focus-within 展开；焦点在
    // span 与子链接之间移动不算收起）
    nav.addEventListener('focusin', (e) => {
        const li = e.target.closest('.has-dropdown');
        const parent = li && li.querySelector(':scope > .nav-parent');
        if (parent) parent.setAttribute('aria-expanded', 'true');
    });
    nav.addEventListener('focusout', (e) => {
        const li = e.target.closest('.has-dropdown');
        const parent = li && li.querySelector(':scope > .nav-parent');
        if (parent && !(e.relatedTarget && li.contains(e.relatedTarget))) {
            syncExpanded(parent);
        }
    });
    // Escape：焦点在子链接上时收起并回到父项
    nav.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const li = e.target.closest('.has-dropdown');
        if (!li) return;
        li.classList.remove('sub-open');
        const parent = li.querySelector(':scope > .nav-parent');
        if (parent) {
            parent.setAttribute('aria-expanded', 'false');
            parent.focus();
        }
    });

    // 桌面：点击下拉之外关闭；点击下拉内的链接同样关闭——SPA 跳转后
    // header 不重渲染，不重置则下拉残留展开、盖在新页面上（键盘展开的
    // sub-open 同样经此收起）
    document.addEventListener('click', (e) => {
        if (!mqDesktop.matches) return;
        if (!e.target.closest('.has-dropdown') || e.target.closest('.has-dropdown a')) {
            resetSubMenus(nav);
        }
    });

    // hover-ready 门控：桌面悬停展开需此开关（见 _header.scss）
    const armHover = () => {
        nav.querySelectorAll('.has-dropdown').forEach((li) => li.classList.add('hover-ready'));
    };
    const disarmHover = () => {
        nav.querySelectorAll('.has-dropdown').forEach((li) => li.classList.remove('hover-ready'));
    };

    if (mqDesktop.matches) {
        armHover(); // 初始即宽屏：直接可用
    }

    if (mqDesktop.addEventListener) {
        mqDesktop.addEventListener('change', (e) => {
            if (!e.matches) {
                // 进入窄屏：拆除 hover-ready（此前只在进入宽屏时武装、回到窄屏
                // 不拆——残留的 hover-ready 配合触屏粘性 :hover 会让更高特异性的
                // transform:none 规则恒压过 sub-open 的箭头旋转，子导航展开后
                // 箭头不翻转、点击导航栏外才恢复）；同时作废待命监听
                if (armController) {
                    armController.abort();
                    armController = null;
                }
                disarmHover();
                return;
            }
            resetSubMenus(nav);
            disarmHover();
            if (armController) armController.abort();
            const controller = new AbortController();
            armController = controller;
            const armOnce = () => {
                if (armController === controller) {
                    armController = null;
                    armHover();
                }
                controller.abort(); // 摘除 pointermove/focusin 中尚未触发的另一个
            };
            window.addEventListener('pointermove', armOnce, { once: true, signal: controller.signal });
            nav.addEventListener('focusin', armOnce, { once: true, signal: controller.signal });
        });
    }
}

/* 重置子导航展开态（收起菜单时由 mobile-nav 调用，跨断点时本模块内部调用） */
export function resetSubMenus(nav) {
    nav.querySelectorAll('.has-dropdown.sub-open').forEach((li) => {
        li.classList.remove('sub-open');
        const parent = li.querySelector(':scope > .nav-parent');
        if (parent) parent.setAttribute('aria-expanded', 'false');
    });
}
