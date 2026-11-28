/* ============================================================================
   control-panel.js — Matrix Rain control panel
   ----------------------------------------------------------------------------
   Fully self-contained and optional:
     1. Uncomment <script src="control-panel.js"></script> in the <head>
     2. Set controlPanel: true in the config of new MatrixRain(...)
   The CSS is injected by this file: nothing to add to the HTML.
   The rain exposes the minimal API used here:
     rain.config            (live configuration object)
     rain.applyUniforms()   (config -> uniforms + bloom, no reconstruction)
     rain.rebuild()         (geometry reconstruction: layers, sizes, density)
     rain.refreshAtlas()    (recreates the atlas texture: filter / new draw)
   ========================================================================== */
(function () {
    'use strict';

    /* ------------------------------------------------------------------ CSS */
    const CSS = `
#mx-panel {
    position: fixed; top: 12px; right: 12px; z-index: 200;
    width: 270px; max-height: calc(100vh - 24px);
    display: flex; flex-direction: column;
    background: rgba(2, 12, 6, 0.88);
    border: 1px solid rgba(0, 255, 100, 0.35);
    border-radius: 6px;
    font-family: 'Courier New', monospace; font-size: 11px;
    color: #7dffb0;
    box-shadow: 0 0 18px rgba(0, 255, 100, 0.12);
    backdrop-filter: blur(3px);
    user-select: none;
}
#mx-head {
    display: flex; align-items: center; gap: 8px;
    padding: 7px 10px;
    border-bottom: 1px solid rgba(0, 255, 100, 0.25);
    cursor: default;
}
#mx-head b { letter-spacing: 1px; color: #aaffcc; }
#mx-fps { margin-left: auto; opacity: 0.7; font-size: 10px; }
#mx-collapse {
    background: none; border: 1px solid rgba(0,255,100,0.4); color: #7dffb0;
    width: 20px; height: 20px; border-radius: 3px; cursor: pointer;
    font-family: inherit; line-height: 1;
}
#mx-body { overflow-y: auto; padding: 4px 10px 10px; }
#mx-body::-webkit-scrollbar { width: 6px; }
#mx-body::-webkit-scrollbar-thumb { background: rgba(0,255,100,0.3); border-radius: 3px; }
.mx-group {
    margin: 10px 0 4px; padding-top: 6px;
    border-top: 1px dashed rgba(0,255,100,0.2);
    color: #aaffcc; letter-spacing: 1px; text-transform: uppercase; font-size: 10px;
    cursor: pointer;
}
.mx-group::before { content: '▾ '; opacity: 0.6; }
.mx-group.closed::before { content: '▸ '; }
.mx-row { margin: 5px 0; }
.mx-row label { display: flex; justify-content: space-between; margin-bottom: 1px; }
.mx-row label b { color: #eafff0; font-weight: normal; }
.mx-row input[type=range] {
    width: 100%; height: 14px; margin: 0;
    accent-color: #19e88e; cursor: pointer; background: transparent;
}
.mx-color { display: flex; align-items: center; justify-content: space-between; margin: 5px 0; }
.mx-color input[type=color] {
    width: 44px; height: 20px; padding: 0; border: 1px solid rgba(0,255,100,0.4);
    border-radius: 3px; background: none; cursor: pointer;
}
.mx-btn {
    display: block; width: 100%; margin-top: 8px; padding: 6px;
    background: rgba(0, 255, 100, 0.12);
    border: 1px solid rgba(0, 255, 100, 0.45); border-radius: 4px;
    color: #aaffcc; font-family: inherit; font-size: 11px;
    letter-spacing: 1px; cursor: pointer;
}
.mx-btn:hover { background: rgba(0, 255, 100, 0.25); }
`;

    /* -------------------------------------------------------- Row definitions
       [label, key, min, max, step, action]
       action: 'u' = applyUniforms | 'r' = rebuild | 'atlas' = refreshAtlas
               'none' = read directly by the animation loop (autoSway, maxPan...) */
    const GROUPS = {
        'Diagnostic': [
            ['diagMode (0-7)', 'diagMode', 0, 7, 1, 'u'],
            ['autoSway (0=off)', 'autoSway', 0, 5, 0.1, 'none'],
            ['textureMipmaps', 'textureMipmaps', 0, 1, 1, 'atlas'],
        ],
        'Glyph': [
            ['glyphAlphaCutoff', 'glyphAlphaCutoff', 0, 0.6, 0.01, 'u'],
            ['glyphEdgeSoftness', 'glyphEdgeSoftness', 0.01, 1, 0.01, 'u'],
        ],
        'Layers / Size': [
            ['layers', 'layers', 1, 11, 1, 'r'],
            ['frontLayerSize', 'frontLayerSize', 4, 120, 1, 'r'],
            ['sizeRatio', 'sizeRatio', 0.3, 0.95, 0.01, 'r'],
            ['frontOpacity', 'frontOpacity', 0, 1, 0.01, 'u'],
            ['slotJitter (-1=auto)', 'slotJitter', -1, 1, 0.01, 'r'],
        ],
        'Tail': [
            ['tailLength', 'tailLength', 2, 60, 1, 'u'],
            ['tailParallax', 'tailParallax', 0, 1, 0.01, 'u'],
            ['tailFade', 'tailFade', 0, 1, 0.01, 'u'],
            ['charRerollRate', 'charRerollRate', 0, 1, 0.01, 'u'],
            // "Adjusting variables" on some tails
            ['tailScrambleRate', 'tailScrambleRate', 0, 1, 0.01, 'u'],
            ['tailScrambleDensity', 'tailScrambleDensity', 0, 1, 0.01, 'u'],
            ['tailScrambleBurst', 'tailScrambleBurst', 0, 0.9, 0.01, 'u'],
        ],
        'Speed': [
            ['baseDropSpeed', 'baseDropSpeed', 10, 400, 1, 'r'],
            ['speedParallax', 'speedParallax', 0, 120, 1, 'r'],
            // Per-column speed deviations (rebuild = new draw)
            ['speedVariationRate', 'speedVariationRate', 0, 1, 0.01, 'r'],
            ['speedVariationAmount', 'speedVariationAmount', 0, 0.9, 0.01, 'r'],
            ['speedVariationParallax', 'speedVariationParallax', 0, 1, 0.01, 'r'],
        ],
        'Grid': [
            // spacing = pixelSize * factor (0.8 = legacy). Perf: particles scale with 1/(X*Y)
            ['glyphSpacingX', 'glyphSpacingX', 0.3, 2, 0.05, 'r'],
            ['glyphSpacingY', 'glyphSpacingY', 0.3, 2, 0.05, 'r'],
        ],
        'Bloom': [
            ['bloomStrength', 'bloomStrength', 0, 5, 0.05, 'u'],
            ['bloomRadius', 'bloomRadius', 0, 1.5, 0.01, 'u'],
            ['bloomThreshold', 'bloomThreshold', 0, 1, 0.01, 'u'],
            ['bloomGradientSize', 'bloomGradientSize', 0.05, 1, 0.01, 'u'],
        ],
        'Matrix errors': [
            ['errorRate', 'errorRate', 0, 0.1, 0.001, 'u'],
            ['errorGlitchingChar', 'errorRateGlitchingChar', 0, 1, 0.01, 'u'],
            ['partialErrorRate', 'partialErrorRate', 0, 0.2, 0.001, 'u'],
            ['partialErrorSize', 'partialErrorSize', 0, 1, 0.01, 'u'],
        ],
        'Decrypt head': [
            ['decryptStrength', 'decryptStrength', 0, 3, 0.05, 'u'],
            ['decryptMix', 'decryptMix', 0, 1, 0.01, 'u'],
            ['decryptFlashSize', 'decryptFlashSize', 0, 3, 0.05, 'u'],
            ['decryptScrambleSize', 'decryptScrambleSize', 0, 3, 0.05, 'u'],
        ],
        'Destruct tail': [
            ['destructStrength', 'destructStrength', 0, 3, 0.05, 'u'],
            ['destructMix', 'destructMix', 0, 1, 0.01, 'u'],
            ['destructFlashSize', 'destructFlashSize', 0, 3, 0.05, 'u'],
            ['destructAlphaBoost', 'destructAlphaBoost', 0, 1, 0.01, 'u'],
        ],
        'Density': [
            ['layerRainPerc', 'layerRainPerc', 0, 1, 0.01, 'u'],
            ['layerDensityRamp', 'layerDensityRamp', 0, 1, 0.01, 'r'],
        ],
        'Interaction': [
            ['enableRepulsionFX (0/1)', 'enableRepulsionFX', 0, 1, 1, 'u'],
            ['repulsionRadius', 'repulsionRadius', 0, 300, 1, 'u'],
            ['repulsionDepth', 'repulsionDepth', 0, 8, 0.1, 'u'],
            ['maxPanX', 'maxPanX', 0, 300, 1, 'none'],
            ['maxPanY', 'maxPanY', 0, 100, 1, 'none'],
        ],
        // Spherical lens (takes priority over repulsion when both are active)
        'Water FX': [
            ['enableWaterFX (0/1)', 'enableWaterFX', 0, 1, 1, 'u'],
            ['waterRadius (0=off)', 'waterRadius', 0, 400, 1, 'u'],
            ['waterStrength', 'waterStrength', 0, 60, 1, 'u'],
            ['waterMagnify', 'waterMagnify', 0, 2, 0.05, 'u'],
            ['waterGlow', 'waterGlow', 0, 4, 0.05, 'u'],
            ['waterEdgeBlur', 'waterEdgeBlur', 0, 1, 0.01, 'u'],
            ['waterDepth', 'waterDepth', 0, 8, 0.1, 'u'],
            ['clickWave (0/1)', 'clickWave', 0, 1, 1, 'none'],
            ['waterWaveStrength', 'waterWaveStrength', 0, 4, 0.05, 'none'],
            ['waterWaveSpeed', 'waterWaveSpeed', 100, 2000, 10, 'u'],
        ],
    };

    const COLORS = [
        ['matrixColor', 'Rain'],
        ['errorColor', 'Error'],
        ['decryptColor', 'Decrypt'],
        ['destructColor', 'Destruct'],
    ];

    // Keys included in the config export (diagnostic tools are excluded)
    const EXPORT_SKIP = new Set(['autoSway', 'textureMipmaps', 'diagMode']);

    /* ------------------------------------------------------------- Helpers */
    const hex6 = n => '0x' + ('000000' + ((n & 0xffffff) >>> 0).toString(16)).slice(-6);
    const cssHex = n => '#' + ('000000' + ((n & 0xffffff) >>> 0).toString(16)).slice(-6);
    const round3 = v => Math.round(v * 1000) / 1000;

    /* -------------------------------------------------------------- attach */
    function attach(rain) {
        if (document.getElementById('mx-panel')) return; // already attached

        const style = document.createElement('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        const cfg = rain.config;

        const panel = document.createElement('div');
        panel.id = 'mx-panel';
        panel.innerHTML =
            '<div id="mx-head"><b>MATRIX CONFIG</b><span id="mx-fps"></span>' +
            '<button id="mx-collapse" title="Collapse">–</button></div>' +
            '<div id="mx-body"></div>';
        document.body.appendChild(panel);
        const body = panel.querySelector('#mx-body');

        /* ---- one slider row ---- */
        const mkRow = (label, key, min, max, step, action) => {
            let val = cfg[key];
            if (key === 'slotJitter' && (val === null || val === undefined)) val = -1;
            if (typeof val === 'boolean') val = val ? 1 : 0; // boolean options as 0/1

            const row = document.createElement('div');
            row.className = 'mx-row';
            const shown = () => {
                let v = cfg[key];
                if (key === 'slotJitter' && (v === null || v === undefined)) return 'auto';
                return (typeof v === 'number') ? round3(v) : String(v);
            };
            row.innerHTML = '<label><span>' + label + '</span><b></b></label>' +
                '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '">';
            const slider = row.querySelector('input');
            const out = row.querySelector('b');
            out.textContent = shown();

            slider.addEventListener('input', () => {
                let v = parseFloat(slider.value);
                if (key === 'slotJitter' && v < -0.5) cfg[key] = null;
                else if (step >= 1) cfg[key] = Math.round(v);
                else cfg[key] = v;
                out.textContent = shown();

                if (action === 'atlas') rain.refreshAtlas(false); // same draw: A/B the filter alone
                else if (action === 'r') rain.rebuild();
                else if (action === 'u') rain.applyUniforms();
                /* 'none': the value is read live by the animation loop */
            });
            return row;
        };

        /* ---- collapsible groups ---- */
        for (const [gname, rows] of Object.entries(GROUPS)) {
            const h = document.createElement('div');
            h.className = 'mx-group';
            h.textContent = gname;
            body.appendChild(h);

            const wrap = document.createElement('div');
            rows.forEach(r => wrap.appendChild(mkRow(...r)));
            body.appendChild(wrap);

            h.addEventListener('click', () => {
                const closed = wrap.style.display === 'none';
                wrap.style.display = closed ? '' : 'none';
                h.classList.toggle('closed', !closed);
            });
        }

        /* ---- colors ---- */
        const ch = document.createElement('div');
        ch.className = 'mx-group';
        ch.textContent = 'Colors';
        body.appendChild(ch);
        const cwrap = document.createElement('div');
        COLORS.forEach(([key, label]) => {
            const row = document.createElement('div');
            row.className = 'mx-color';
            row.innerHTML = '<span>' + label + ' <b>' + hex6(cfg[key]) + '</b></span>' +
                '<input type="color" value="' + cssHex(cfg[key]) + '">';
            const input = row.querySelector('input');
            const out = row.querySelector('b');
            input.addEventListener('input', () => {
                cfg[key] = parseInt(input.value.slice(1), 16);
                out.textContent = hex6(cfg[key]);
                rain.applyUniforms();
            });
            cwrap.appendChild(row);
        });
        body.appendChild(cwrap);
        ch.addEventListener('click', () => {
            const closed = cwrap.style.display === 'none';
            cwrap.style.display = closed ? '' : 'none';
            ch.classList.toggle('closed', !closed);
        });

        /* ---- buttons ---- */
        const atlasBtn = document.createElement('button');
        atlasBtn.className = 'mx-btn';
        atlasBtn.textContent = 'NEW ATLAS DRAW';
        atlasBtn.title = 'Redraws the atlas with new random characters';
        atlasBtn.addEventListener('click', () => rain.refreshAtlas(true));
        body.appendChild(atlasBtn);

        /* ---- atlas inspector ---- */
        const atlasView = document.createElement('div');
        atlasView.style.display = 'none';
        atlasView.style.marginTop = '8px';
        body.appendChild(atlasView);

        const inspBtn = document.createElement('button');
        inspBtn.className = 'mx-btn';
        inspBtn.textContent = 'INSPECT ATLAS';
        inspBtn.title = 'Shows the atlas and detects empty (black) cells';
        inspBtn.addEventListener('click', () => {
            if (atlasView.style.display !== 'none') {
                atlasView.style.display = 'none';
                inspBtn.textContent = 'INSPECT ATLAS';
                return;
            }
            const src = rain.atlasCanvas;
            if (!src) { atlasView.textContent = 'atlas unavailable'; atlasView.style.display = ''; return; }

            // Analysis: max brightness per cell (4px margin to skip the border)
            const g = 16, cs = src.width / g;
            const data = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
            const bad = [];
            for (let i = 0; i < g * g; i++) {
                const cx = (i % g) * cs, cy = Math.floor(i / g) * cs;
                let mx = 0;
                for (let y = 4; y < cs - 4; y += 2)
                    for (let x = 4; x < cs - 4; x += 2) {
                        const v = data[((cy + y) * src.width + (cx + x)) * 4];
                        if (v > mx) mx = v;
                    }
                if (mx < 32) bad.push(i);
            }

            // Render: downscaled atlas + empty cells outlined in red
            const view = document.createElement('canvas');
            const size = 244;
            view.width = size; view.height = size;
            view.style.width = '100%';
            view.style.imageRendering = 'pixelated';
            view.style.border = '1px solid rgba(0,255,100,0.35)';
            const vctx = view.getContext('2d');
            vctx.drawImage(src, 0, 0, size, size);
            const vcs = size / g;
            vctx.strokeStyle = 'rgba(255,40,40,0.95)';
            vctx.lineWidth = 2;
            bad.forEach(i => vctx.strokeRect((i % g) * vcs + 1, Math.floor(i / g) * vcs + 1, vcs - 2, vcs - 2));

            const report = document.createElement('div');
            report.style.margin = '4px 0';
            report.textContent = bad.length
                ? ('EMPTY CELLS: ' + bad.length + ' -> [' + bad.join(', ') + ']')
                : 'No empty cell detected (max/cell >= 32/255).';
            report.style.color = bad.length ? '#ff6a6a' : '#7dffb0';

            atlasView.innerHTML = '';
            atlasView.appendChild(report);
            atlasView.appendChild(view);
            atlasView.style.display = '';
            inspBtn.textContent = 'CLOSE ATLAS';
        });
        body.appendChild(inspBtn);

        const expBtn = document.createElement('button');
        expBtn.className = 'mx-btn';
        expBtn.textContent = 'COPY CONFIG';
        expBtn.addEventListener('click', () => {
            // Generates a JS literal ready to paste into new MatrixRain('matrix1', {...})
            const keys = Object.values(GROUPS).flat().map(r => r[1])
                .filter(k => !EXPORT_SKIP.has(k))
                .concat(COLORS.map(c => c[0]));
            const lines = keys.map(k => {
                let v = cfg[k];
                if (v === null || v === undefined) v = 'null';
                else if (COLORS.some(c => c[0] === k)) v = hex6(v);
                else if (typeof v === 'number') v = round3(v);
                return '    ' + k + ': ' + v + ',';
            });
            const text = '{\n' + lines.join('\n') + '\n}';
            navigator.clipboard.writeText(text).then(() => {
                expBtn.textContent = 'COPIED!';
                setTimeout(() => expBtn.textContent = 'COPY CONFIG', 1200);
            }).catch(() => {
                // fallback (clipboard unavailable on file:// in some browsers)
                console.log(text);
                expBtn.textContent = 'SEE CONSOLE';
                setTimeout(() => expBtn.textContent = 'COPY CONFIG', 1600);
            });
        });
        body.appendChild(expBtn);

        /* ---- collapse / expand the panel ---- */
        panel.querySelector('#mx-collapse').addEventListener('click', () => {
            const hidden = body.style.display === 'none';
            body.style.display = hidden ? '' : 'none';
            panel.querySelector('#mx-collapse').textContent = hidden ? '–' : '+';
        });

        /* ---- FPS counter ---- */
        const fpsEl = panel.querySelector('#mx-fps');
        let frames = 0, last = performance.now();
        (function fpsLoop(now) {
            frames++;
            if (now - last >= 500) {
                fpsEl.textContent = Math.round(frames * 1000 / (now - last)) + ' FPS';
                frames = 0; last = now;
            }
            requestAnimationFrame(fpsLoop);
        })(last);
    }

    window.MatrixControlPanel = { attach };
})();
