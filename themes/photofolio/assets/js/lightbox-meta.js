/**
 * 灯箱元信息面板渲染（独立模块；集成见 lightbox.js）
 *
 * - 地点/日期简行、EXIF 分行列表、标题下方分类/系列chip——由照片对象填充；
 *   标题（caption）与节气标识仍由 lightbox.js 直接写入
 * - 镜头型号展示缩减：仅保留到光圈值为止（`f/x-x` 与「焦距/光圈」`x/y` 两种
 *   EXIF 写法），其后的字母/系列后缀（Z、VR、S、Di III VC VXD…）不展示；
 *   型号统一大写——照片数据原始记录不动，仅灯箱展示处理
 * - EXIF 行结构（图标/chip）由模板渲染，这里只填值——行配置与 li 列表
 *   恒定，初始化时一次建好，切图时不再重建；单位/缺失文案由模板 data-* 的
 *   i18n 格式串提供，JS 不再硬编码 mm/f//ISO/s/N/A
 */
import { fillTemplate } from './utils.js';

export function initLightboxMeta({ chipsEl, metaEl, metaPlaceEl, metaDateEl, exifList }) {
    const shortLens = (lens) => {
        // 光圈两种写法：f/4-6.3 与「焦距/光圈」16/1.8（Viltrox AF 16/1.8 Z 实测，
        // 2026-11-30）；只认前一种时其 Z 后缀截不掉。截到光圈值末尾后统一大写，
        // 与机身型号的全大写展示口径一致
        const m = lens.match(
            /f\/?\d+(?:[.,]\d+)?(?:[-–]\d+(?:[.,]\d+)?)?|\d+(?:[-–]\d+)?\/\d+(?:[.,]\d+)?(?:[-–]\d+(?:[.,]\d+)?)?/i
        );
        return (m ? lens.slice(0, m.index + m[0].length) : lens).trim().toUpperCase();
    };

    // 简略信息行：地点 / 日期（带图标，组间空格分隔）；空项隐藏，全空则隐藏整个区域。
    // 拍摄参数简行已整体移除（EXIF 由下方分行列表完整展示）——此前 setMeta 的内联
    // display:'' 会压过样式表的全局隐藏规则让它复活，中屏双列下其超长 nowrap 内容
    // 把第一列轨道撑宽，地点/日期列整体右移、与 EXIF 行错位
    function setMeta(p) {
        if (!metaEl) return;
        const rows = [
            [metaPlaceEl, p.place],
            [metaDateEl, p.date]
        ];
        let any = false;
        rows.forEach(([el, text]) => {
            if (!el) return;
            // 日期行的文本写在值 span 里，外层 span 还承载左侧的节气标识
            const valueEl = el.querySelector('.lightbox-meta-date-value') || el;
            valueEl.textContent = text || '';
            const group = el.closest('.lightbox-meta-group') || el.parentElement;
            group.style.display = text ? '' : 'none';
            if (text) any = true;
        });
        metaEl.style.display = any ? '' : 'none';
    }

    // EXIF 分行列表（行配置与 li 列表恒定，初始化时一次建好）：
    // 单位/缺失文案由模板 data-format / data-missing 提供（i18n）；
    // 普通项空值隐藏，相机/镜头缺失显示占位（相机删除线）
    const exifLis = exifList ? Array.from(exifList.querySelectorAll('li')) : [];

    function renderExif(p) {
        if (!exifList) return;
        exifLis.forEach((li) => {
            const valueEl = li.querySelector('.exif-value');
            if (!valueEl) return;
            const key = li.dataset.exifKey;
            const value = p[key] || '';
            const missing = li.dataset.missing;
            valueEl.classList.remove('is-missing');
            if (value) {
                li.style.display = '';
                valueEl.textContent = li.dataset.format
                    ? fillTemplate(li.dataset.format, { VALUE: value })
                    : value;
            } else if (missing !== undefined) {
                li.style.display = '';
                valueEl.textContent = missing;
                if (li.dataset.missingStrike === 'true') valueEl.classList.add('is-missing');
            } else {
                li.style.display = 'none';
            }
        });
    }

    // 标题下方的分类/系列chip（点击跳转对应页面）：常驻chip保留，仅对新增/
    // 删除的chip做淡入淡出；chip行本身从空↔有高度折叠（见 _lightbox-panel.scss）
    const chipsInner = chipsEl ? (chipsEl.querySelector('.lightbox-chips-inner') || chipsEl) : null;

    function makeChip(t) {
        const a = document.createElement('a');
        a.className = 'lightbox-chip';
        a.href = t.url;
        a.textContent = t.text;
        a.dataset.chipKey = t.key;
        return a;
    }

    function renderChips(p) {
        if (!chipsEl || !chipsInner) return;
        // key 用chip类型而非值：分类值变化只更新文字（文字不淡出），
        // 只有系列chip等“整类chip有↔无”才走淡入/淡出
        const chips = [];
        if (p.category && p.categoryUrl) chips.push({ key: 'category', text: p.category, url: p.categoryUrl });
        if (p.series && p.seriesUrl) chips.push({ key: 'series', text: p.series, url: p.seriesUrl });
        const wanted = new Set(chips.map((t) => t.key));

        // 整类chip不再存在：先淡出；延时移除与 --transition-standard 同长
        Array.from(chipsInner.children).forEach((el) => {
            if (!el.dataset.chipKey || wanted.has(el.dataset.chipKey)) return;
            if (el.classList.contains('is-leaving')) return;
            el.classList.add('is-leaving');
            el.setAttribute('aria-hidden', 'true');
            el.tabIndex = -1;
            setTimeout(() => { if (el.isConnected) el.remove(); }, 320);
        });

        // 同类型chip复用并原位更新文字；整类新增才插入并淡入
        chips.forEach((t, i) => {
            let el = Array.from(chipsInner.children).find((node) => (
                node.dataset.chipKey === t.key && !node.classList.contains('is-leaving')
            ));
            if (!el) {
                el = makeChip(t);
                el.classList.add('is-entering');
                chipsInner.insertBefore(el, chipsInner.children[i] || null);
                void el.offsetWidth; // 先提交 entering 起点，再移除 class 触发过渡
                requestAnimationFrame(() => el.classList.remove('is-entering'));
            } else {
                if (el.getAttribute('href') !== t.url) el.href = t.url;
                if (el.textContent !== t.text) el.textContent = t.text;
            }
        });
        chipsEl.classList.toggle('is-visible', chips.length > 0);
    }

    return {
        shortLens,
        render(p) {
            setMeta(p);
            renderExif(p);
            renderChips(p);
        }
    };
}
