/**
 * 正文代码块复制按钮：
 * 为 .journal-content 内的 pre 包裹 .code-block 并注入右上角复制按钮；
 * 复制时剔除 Chroma 行号（.ln），仅复制代码本體；按钮文案来自 #js-entry-urls
 * 的 data-copy-label / data-copied-label（构建期 i18n）。
 * 觸屏（hover: none）預設隱藏按鈕，點擊代碼區塊才顯示，點擊區塊外收起。
 */
let touchDismissBound = false;

function bindTouchDismiss() {
    if (touchDismissBound) return;
    touchDismissBound = true;
    const touchMedia = window.matchMedia('(hover: none)');
    document.addEventListener('click', (e) => {
        if (!touchMedia.matches) return;
        const block = e.target.closest('.code-block');
        document.querySelectorAll('.code-block.is-touch-active').forEach((el) => {
            if (el !== block) el.classList.remove('is-touch-active');
        });
        if (!block) return;
        if (e.target.closest('.code-copy-btn')) return; // 點擊複製按鈕保持顯示
        block.classList.add('is-touch-active');
    });
}

export function initCodeCopy() {
    bindTouchDismiss();
    const meta = document.getElementById('js-entry-urls');
    const copyLabel = (meta && meta.dataset.copyLabel) || '';
    const copiedLabel = (meta && meta.dataset.copiedLabel) || '';

    document.querySelectorAll('.journal-content pre').forEach((pre) => {
        if (pre.parentElement && pre.parentElement.classList.contains('code-block')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'code-block';
        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'code-copy-btn';
        button.textContent = copyLabel;
        button.setAttribute('aria-label', copyLabel);
        wrapper.appendChild(button);

        let resetTimer = null;
        button.addEventListener('click', async () => {
            const clone = pre.cloneNode(true);
            clone.querySelectorAll('.ln').forEach((el) => el.remove());
            const text = clone.textContent.replace(/\n$/, '');
            try {
                await navigator.clipboard.writeText(text);
                button.textContent = copiedLabel;
                button.setAttribute('aria-label', copiedLabel);
                button.classList.add('is-copied');
                if (resetTimer) clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    button.textContent = copyLabel;
                    button.setAttribute('aria-label', copyLabel);
                    button.classList.remove('is-copied');
                    resetTimer = null;
                }, 1600);
            } catch (err) {
                console.warn('[code-copy] copy failed:', err);
            }
        });
    });
}
