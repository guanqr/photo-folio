/**
 * 觀鳥記錄頁「統計原則」浮窗：
 * - 點擊問號切換開合；點擊空白區域或按 Esc 收合（Esc 歸還焦點到問號）
 * - 開合走 opacity 淡入淡出（與燈箱圖表說明同款）：淡入下一幀加 is-open；
 *   收起先摘 is-open 等過渡結束再移除 details 的 open（display 切換會立刻
 *   中斷過渡），減弱動態時直接切換
 * 全局委托一次，SPA 換頁後對新頁面 DOM 同樣生效。
 */
import { prefersReducedMotion } from './utils.js';

export function initBirdingRuleHelp() {
    const timers = new WeakMap();
    const rafs = new WeakMap();

    const popOf = (help) => help.querySelector('.birding-rule-pop');

    function clearPending(help) {
        const timer = timers.get(help);
        if (timer) {
            clearTimeout(timer);
            timers.delete(help);
        }
        const raf = rafs.get(help);
        if (raf) {
            cancelAnimationFrame(raf);
            rafs.delete(help);
        }
    }

    function fadeMs(help) {
        const pop = popOf(help);
        if (!pop) return 0;
        const d = parseFloat(getComputedStyle(pop).transitionDuration);
        return Number.isNaN(d) ? 0 : d * 1000;
    }

    function open(help, trigger) {
        clearPending(help);
        help.open = true;
        trigger.setAttribute('aria-expanded', 'true');
        help.classList.remove('is-open');
        if (prefersReducedMotion() || !popOf(help)) {
            help.classList.add('is-open');
            return;
        }
        const raf = requestAnimationFrame(() => {
            rafs.delete(help);
            if (help.open) help.classList.add('is-open');
        });
        rafs.set(help, raf);
    }

    function close(help, trigger, refocus) {
        if (!help.open) return;
        clearPending(help);
        help.classList.remove('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        const finish = () => {
            help.open = false;
            if (refocus && trigger) trigger.focus();
        };
        if (prefersReducedMotion() || !popOf(help)) {
            finish();
            return;
        }
        const timer = setTimeout(finish, fadeMs(help) + 20);
        timers.set(help, timer);
    }

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.birding-rule-trigger');
        if (trigger) {
            const help = trigger.closest('.birding-rule-help');
            if (!help) return;
            e.preventDefault(); // 手動管理開合以保留淡出過渡
            if (help.open && !timers.has(help)) {
                close(help, trigger, false);
            } else {
                open(help, trigger);
            }
            return;
        }
        document.querySelectorAll('.birding-rule-help').forEach((help) => {
            if (help.open && !help.contains(e.target)) {
                close(help, help.querySelector('.birding-rule-trigger'), false);
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        document.querySelectorAll('.birding-rule-help').forEach((help) => {
            if (help.open) close(help, help.querySelector('.birding-rule-trigger'), true);
        });
    });
}
