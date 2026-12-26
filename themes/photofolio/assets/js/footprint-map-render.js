/**
 * 足迹地图 SVG 图层构建（2026-12-26 自 footprint-map.js 拆出）
 *
 * 首次构建创建 svg / defs / 网格 / 点迹 / 陆地填充与描边 / 省国区块 / 高精度
 * mask；纯 DOM 构建，数据加载、状态生命周期与交互留在 footprint-map.js。
 */
import {
    SVG_NS, project, matrixFrom, buildGrid, buildLand, buildRegionLayer
} from './footprint-geometry.js';
import { provinceNameOf } from './footprint-map-data.js';

export function buildFootprintArtwork({
    root, pr, points, landGeom, provData, countryData,
    locationData, statsByName, countFormat, regionLabelFormat
}) {
    // 首次构建：创建网格、点迹与弹层，先挂出网格与点迹，陆地区块随后补入
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${pr.W} ${pr.H}`);
    svg.setAttribute('role', 'group');

    // 点迹光晕的辉光渐变（只定义一次）：颜色走 accent token，中心亮、边缘
    // 透明衰减，比纯色半透明圆更像发光；无滤镜成本（2026-11-15）
    const defs = document.createElementNS(SVG_NS, 'defs');
    const glow = document.createElementNS(SVG_NS, 'radialGradient');
    glow.setAttribute('id', 'footprint-photo-glow');
    [[0, '0.5'], [0.55, '0.2'], [1, '0']].forEach(([offset, opacity]) => {
        const stop = document.createElementNS(SVG_NS, 'stop');
        stop.setAttribute('offset', String(offset));
        stop.style.stopColor = 'var(--color-accent)'; // 属性不支持 var()，走 CSS 属性
        stop.style.stopOpacity = opacity;
        glow.appendChild(stop);
    });
    defs.appendChild(glow);
    svg.appendChild(defs);

    const grid = document.createElementNS(SVG_NS, 'g');
    grid.setAttribute('class', 'footprint-grid');
    buildGrid(grid, pr);
    svg.appendChild(grid);

    // 照片点迹：小圆点、纯展示（整组 pointer-events none）
    const dots = document.createElementNS(SVG_NS, 'g');
    dots.setAttribute('class', 'footprint-photo-dots');
    const dotsData = points.map((p) => {
        const [x, y] = project(pr, p.lng, p.lat);
        const inner = document.createElementNS(SVG_NS, 'g');
        inner.setAttribute('transform', `translate(${x},${y})`);
        // 光环 + 核心（旧光点同款两层结构，点迹清晰可见）
        const halo = document.createElementNS(SVG_NS, 'circle');
        halo.setAttribute('class', 'footprint-photo-halo');
        halo.setAttribute('r', 3); // 2026-11-15 用户裁定：点迹偏大，光晕 6→3
        halo.setAttribute('fill', 'url(#footprint-photo-glow)'); // 辉光渐变（见上方 defs）
        inner.appendChild(halo);
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('class', 'footprint-photo-dot');
        dot.setAttribute('r', 1); // 核心 2→1，整体约缩小到原面积 1/4
        inner.appendChild(dot);
        dots.appendChild(inner);
        return { inner, lng: p.lng, lat: p.lat }; // 增量重投影时用于重定位
    });
    // 点迹错峰入场：animation-delay 按序号注入（起播 80ms、10ms 步进）——
    // 地图几何先于光点呈现；CSS animation 首帧必从 0 起播，不依赖类切换时序；
    // 减弱动态偏好由 CSS 媒体查询直显（animation:none），无需 JS 分支
    const DOT_REVEAL_BASE_MS = 80;
    const DOT_REVEAL_STEP_MS = 10;
    dotsData.forEach((d, i) => {
        d.inner.style.animationDelay = `${DOT_REVEAL_BASE_MS + i * DOT_REVEAL_STEP_MS}ms`;
    });
    svg.appendChild(dots);

    const tooltip = document.createElement('div');
    tooltip.className = 'footprint-tooltip';
    tooltip.setAttribute('role', 'status');

    root.replaceChildren(svg, tooltip);

    // 视图状态：增量重投影依赖（重建路径只更新这些，不重建 DOM）
    const view = {
        svg, grid, gridPr: pr, land: null, landStroke: null, landPr: null,
        prov: null, provPr: null, country: null, countryPr: null,
        dotsData, pr,
    };

    // 陆地几何（数据已在投影前加载；失败仅降级为网格 + 点迹）
    // 填充与描边拆成两组：高精度区域内两层都由 mask 挖掉，区块用单层深色实色；
    // 填充单列一组也便于整条隐藏主岛低精度路径（见下方 small/国界 bbox 处理）
    if (landGeom) {
        const landFill = document.createElementNS(SVG_NS, 'g');
        landFill.setAttribute('class', 'footprint-land footprint-land-fill');
        buildLand(landFill, landGeom.data, pr, landGeom.quant, landGeom.delta);
        const landStroke = document.createElementNS(SVG_NS, 'g');
        landStroke.setAttribute('class', 'footprint-land footprint-land-stroke');
        buildLand(landStroke, landGeom.data, pr, landGeom.quant, landGeom.delta);
        const landTransform = matrixFrom(pr, view.pr);
        landFill.setAttribute('transform', landTransform);
        landStroke.setAttribute('transform', landTransform);
        view.land = landFill;
        view.landStroke = landStroke;
        view.landPr = pr;
        svg.insertBefore(landFill, grid);
        svg.insertBefore(landStroke, grid);

        // 细小低精度陆地：长条/退化 sliver 整条不绘制，消除东海—日本一带
        // 多余的细直线闭合轮廓；实心小岛保留填充与描边。用填充采样占比区分
        // “实心岛”和“细线状退化多边形”，避免把小岛也一起删掉。
        const fillPaths = [...landFill.querySelectorAll('path')];
        landStroke.querySelectorAll('path').forEach((strokePath, i) => {
            let box;
            try {
                box = strokePath.getBBox();
            } catch {
                return;
            }
            const degX = box.width / (pr.s * pr.cos1);
            const degY = box.height / pr.s;
            if (Math.max(degX, degY) > 4) return;
            const fillPath = fillPaths[i];
            const N = 6;
            let inside = 0;
            if (fillPath && typeof fillPath.isPointInFill === 'function') {
                const probe = svg.createSVGPoint();
                for (let iy = 0; iy < N; iy++) {
                    for (let ix = 0; ix < N; ix++) {
                        probe.x = box.x + (box.width * (ix + 0.5)) / N;
                        probe.y = box.y + (box.height * (iy + 0.5)) / N;
                        try {
                            if (fillPath.isPointInFill(probe)) inside += 1;
                        } catch {
                            /* 忽略不可测路径 */
                        }
                    }
                }
            }
            if (inside / (N * N) < 0.08) {
                if (fillPath) fillPath.classList.add('footprint-land-hidden');
                strokePath.classList.add('footprint-land-hidden');
            }
        });
    }

    // 省份区块：每省一个合并 path（填充 + 描边）；数据为 {quant, data: {省名: 多边形数组}}
    if (provData) {
        const prov = document.createElementNS(SVG_NS, 'g');
        prov.setAttribute('class', 'footprint-regions');
        buildRegionLayer(prov, provData, pr, locationData, statsByName, provinceNameOf, countFormat, regionLabelFormat);
        prov.setAttribute('transform', matrixFrom(pr, view.pr));
        view.prov = prov;
        view.provPr = pr;
        svg.insertBefore(prov, grid);
    }

    // 海外国家区块（键 = 站点地点名，与 locations.toml 一致）
    if (countryData) {
        const country = document.createElementNS(SVG_NS, 'g');
        country.setAttribute('class', 'footprint-regions');
        buildRegionLayer(country, countryData, pr, locationData, statsByName, (key) => key, countFormat, regionLabelFormat);
        country.setAttribute('transform', matrixFrom(pr, view.pr));
        view.country = country;
        view.countryPr = pr;
        svg.insertBefore(country, grid);
    }

    // 高精度省/国界区域用自身填充/描边；陆地填充层与描边层在高精度区域内
    // 都由 mask 挖掉，区外保留低精度陆地/海岸线；高精度区块用单层实色，
    // 深色块边缘即高精度轮廓，不会出现两层叠加后边缘跑到 NE 海岸线的问题。
    if (view.landStroke && (view.prov || view.country)) {
        const mask = document.createElementNS(SVG_NS, 'mask');
        mask.setAttribute('id', 'footprint-land-mask');
        mask.setAttribute('maskUnits', 'userSpaceOnUse');
        mask.setAttribute('maskContentUnits', 'userSpaceOnUse');
        mask.setAttribute('x', '0');
        mask.setAttribute('y', '0');
        mask.setAttribute('width', String(pr.W));
        mask.setAttribute('height', String(pr.H));
        const maskBg = document.createElementNS(SVG_NS, 'rect');
        maskBg.setAttribute('x', '0');
        maskBg.setAttribute('y', '0');
        maskBg.setAttribute('width', String(pr.W));
        maskBg.setAttribute('height', String(pr.H));
        maskBg.setAttribute('fill', 'white'); // mask 亮度：白显（描边默认透出）
        mask.appendChild(maskBg);
        const highPaths = [];
        [view.prov, view.country].filter(Boolean).forEach((group) => {
            group.querySelectorAll('.footprint-region').forEach((region) => {
                highPaths.push(region);
                const hole = document.createElementNS(SVG_NS, 'path');
                hole.setAttribute('d', region.getAttribute('d'));
                hole.setAttribute('class', 'footprint-land-mask-region');
                mask.appendChild(hole);
            });
        });
        // 岛屿/小型陆地的整条 land path 若大部分落在高精度区域内，整条挖掉：
        // 只挖区域多边形的话，NE 岛屿在外沿仍会露出第二圈线（日本最明显）；
        // 5×5 采样判断“大部分在区域内”，避免误伤横跨区域的大陆块。
        if (highPaths.length) {
            const probe = svg.createSVGPoint();
            const highBoxes = [];
            highPaths.forEach((high) => {
                try {
                    highBoxes.push(high.getBBox());
                } catch {
                    /* 忽略不可量测的路径 */
                }
            });
            const hideLand = (landPath) => {
                const hole = document.createElementNS(SVG_NS, 'path');
                hole.setAttribute('d', landPath.getAttribute('d'));
                hole.setAttribute('class', 'footprint-land-mask-region');
                mask.appendChild(hole);
            };
            // 主岛（本州/北海道/九州/四国）整体落在国界包围盒内：低精度填充与描边
            // 整条隐藏，由高精度国界提供轮廓；萨哈林/朝鲜等大块陆地不在 bbox 内，不受影响
            const countryBoxes = view.country
                ? [...view.country.querySelectorAll('.footprint-region')]
                    .map((countryRegion) => {
                        try {
                            return countryRegion.getBBox();
                        } catch {
                            return null;
                        }
                    })
                    .filter(Boolean)
                : [];
            const insideHigh = (x, y) => highPaths.some((high) => {
                try {
                    if (typeof high.isPointInFill === 'function') return high.isPointInFill(probe);
                    const hb = high.getBBox();
                    return x >= hb.x && x <= hb.x + hb.width && y >= hb.y && y <= hb.y + hb.height;
                } catch {
                    return false;
                }
            });
            const N = 5;
            const fillPaths = [...view.land.querySelectorAll('path')];
            view.landStroke.querySelectorAll('path').forEach((landPath, landIndex) => {
                let box;
                try {
                    box = landPath.getBBox();
                } catch {
                    return;
                }
                // 处理本州/北海道/九州/四国等主岛级 land path（跨度 >2°），
                // 保留国界内真正的小岛（跨度 ≤2°）的填充与轮廓
                const largeLand = Math.max(box.width / (pr.s * pr.cos1), box.height / pr.s) > 2;
                const inCountryBox = largeLand && countryBoxes.some((cb) => box.x >= cb.x && box.y >= cb.y
                    && box.x + box.width <= cb.x + cb.width
                    && box.y + box.height <= cb.y + cb.height);
                if (inCountryBox) {
                    // 填充与描边整条隐藏；再挖 mask 已无意义（display:none 已不渲染）
                    landPath.classList.add('footprint-land-hidden');
                    const fillPath = fillPaths[landIndex];
                    if (fillPath) fillPath.classList.add('footprint-land-hidden');
                    return;
                }
                const nearHigh = highBoxes.some((hb) => box.x <= hb.x + hb.width
                    && box.x + box.width >= hb.x
                    && box.y <= hb.y + hb.height
                    && box.y + box.height >= hb.y);
                if (!nearHigh) return;
                let land = 0;
                let covered = 0;
                for (let iy = 0; iy < N; iy++) {
                    for (let ix = 0; ix < N; ix++) {
                        probe.x = box.x + (box.width * (ix + 0.5)) / N;
                        probe.y = box.y + (box.height * (iy + 0.5)) / N;
                        let inLand = true;
                        try {
                            if (typeof landPath.isPointInFill === 'function') {
                                inLand = landPath.isPointInFill(probe);
                            }
                        } catch {
                            inLand = false;
                        }
                        if (!inLand) continue;
                        land += 1;
                        if (insideHigh(probe.x, probe.y)) covered += 1;
                    }
                }
                if (land > 0 && covered / land >= 0.8) hideLand(landPath);
            });
        }
        defs.appendChild(mask);
        // 填充层也挖掉：高精度区块改用单层实色，边缘严格等于高精度轮廓，
        // 不再出现“陆地填充叠加后深色块边缘跑到 NE 海岸线”的问题
        view.land.setAttribute('mask', 'url(#footprint-land-mask)');
        view.landStroke.setAttribute('mask', 'url(#footprint-land-mask)');
    }

    return { view, tooltip };
}
