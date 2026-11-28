/* ============================================================================
   control-panel.js — Matrix Rain control panel (V11)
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
   V10 additions used here (all optional, feature-tested):
     rain.setLayers(n)      (live depth presets, 0 = back to the page config)
     rain.playTitle()       (title reveal)
     rain.resetCamera()     (smooth return to the home framing)
     rain.stats             ({ particles, fps })
     rain.renderScale       (adaptive quality: shown in the header when < 100%)
     rain.atlasGrid         (atlas cells per row; V9 was always 16)
   V11 additions: the "Light (V11)", "Optics (V11)" and "Life (V11)" groups
   and the SURGE button (rain.triggerSurge).
   Keyboard: P shows / hides the panel (handled by the rain).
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
.mx-presets { display: flex; gap: 3px; margin-top: 8px; }
.mx-presets button { flex: 1; padding: 4px 0; margin: 0; }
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
            // V10: SDF glyphs. cutoff = stroke weight, softness = edge ramp (screen px)
            ['glyphAlphaCutoff', 'glyphAlphaCutoff', 0, 0.6, 0.01, 'u'],
            ['glyphEdgeSoftness', 'glyphEdgeSoftness', 0, 1, 0.01, 'u'],
            ['sdfGlyphs (0/1)', 'sdfGlyphs', 0, 1, 1, 'atlas'],
            ['glyphSet (0=film 1=legacy)', 'glyphSet', 0, 1, 1, 'atlas'],
            ['glyphMirror (0/1)', 'glyphMirror', 0, 1, 1, 'atlas'],
            ['glyphBrightnessJitter', 'glyphBrightnessJitter', 0, 0.6, 0.01, 'u'],
            ['headGlow', 'headGlow', 0, 2, 0.05, 'u'],
        ],
        // V11: a glyph is a light source (all 0 = the flat V10 glyph)
        'Light (V11)': [
            ['glyphCore (hot stroke core)', 'glyphCore', 0, 1.5, 0.01, 'u'],
            ['glyphGlow', 'glyphGlow', 0, 1.5, 0.01, 'u'],
            ['headTrail (chars)', 'headTrail', 0, 5, 0.05, 'u'],
            ['headHeat', 'headHeat', 0, 2, 0.01, 'u'],
            ['tailHueShift', 'tailHueShift', 0, 1, 0.01, 'u'],
            ['lineBrightnessJitter', 'lineBrightnessJitter', 0, 0.9, 0.01, 'u'],
            ['glintRate', 'glintRate', 0, 0.3, 0.005, 'u'],
            ['glintStrength', 'glintStrength', 0, 3, 0.05, 'u'],
            // multi-layer: 0 = V10 (every layer adds up)
            ['occlusion', 'occlusion', 0, 1, 0.01, 'u'],
            ['occlusionSpread (dark rim)', 'occlusionSpread', 0, 3, 0.05, 'u'],
            ['depthHue (aerial)', 'depthHue', 0, 1, 0.01, 'none'],
            ['deepSparkle', 'deepSparkle', 0, 1, 0.01, 'u'],
        ],
        // V11: final-pass optics (need cinematic = 1)
        'Optics (V11)': [
            ['anamorphic (streaks)', 'anamorphic', 0, 2, 0.01, 'u'],
            ['anamorphicThreshold', 'anamorphicThreshold', 0.3, 2.5, 0.01, 'u'],
            ['atmosphere', 'atmosphere', 0, 2, 0.01, 'u'],
            ['splitTone', 'splitTone', 0, 1, 0.01, 'u'],
            ['highlightSpill', 'highlightSpill', 0, 2, 0.01, 'u'],
            ['scanlines', 'scanlines', 0, 0.6, 0.01, 'u'],
            ['scanlineSize (px)', 'scanlineSize', 2, 8, 1, 'u'],
            // the HTML text (intro, help, toasts, HUD): V10.2's CRT raster
            ['textScanlines (HTML text)', 'textScanlines', 0, 1, 0.01, 'u'],
            ['textScanlineSize (px)', 'textScanlineSize', 2, 8, 1, 'u'],
        ],
        // V11: surges of light + the always-on camera drift (read live)
        'Life (V11)': [
            ['surgeInterval (0=off)', 'surgeInterval', 0, 180, 1, 'none'],
            ['surgeJitter', 'surgeJitter', 0, 1, 0.01, 'none'],
            ['surgeStrength', 'surgeStrength', 0, 3, 0.05, 'none'],
            ['surgeDuration', 'surgeDuration', 0.8, 10, 0.1, 'none'],
            ['surgeWidth', 'surgeWidth', 0.2, 5, 0.05, 'none'],
            ['surgeWake', 'surgeWake', 0, 1, 0.01, 'none'],
            // set when a surge starts (it sizes its travel)
            ['surgeDepthDelay', 'surgeDepthDelay', 0, 1.5, 0.01, 'none'],
            ['surgeAfterTitle (0/1)', 'surgeAfterTitle', 0, 1, 1, 'none'],
            ['surgeOnWarp (0/1)', 'surgeOnWarp', 0, 1, 1, 'none'],
            ['cameraBreath (master)', 'cameraBreath', 0, 4, 0.05, 'none'],
            ['cameraBreathSpeed', 'cameraBreathSpeed', 0, 5, 0.05, 'none'],
            ['cameraBreathX', 'cameraBreathX', 0, 85, 0.5, 'none'],
            ['cameraBreathY', 'cameraBreathY', 0, 30, 0.5, 'none'],
            ['cameraBreathZ (dolly)', 'cameraBreathZ', 0, 60, 0.5, 'none'],
        ],
        'Layers / Size': [
            ['layers (1-8)', 'layers', 1, 8, 1, 'r'],
            ['frontLayerSize', 'frontLayerSize', 4, 120, 1, 'r'],
            ['sizeRatio', 'sizeRatio', 0.3, 0.95, 0.01, 'r'],
            ['frontOpacity', 'frontOpacity', 0, 1, 0.01, 'u'],
            ['slotJitter (-1=auto)', 'slotJitter', -1, 1, 0.01, 'r'],
            ['minGlyphSize', 'minGlyphSize', 2, 12, 0.5, 'r'],
            ['layerSpacing (0=auto)', 'layerSpacing', 0, 1500, 10, 'r'],
            // V10.2: per-layer grid scale spread (0 = the grids of evenly spaced layers line up)
            ['layerScatter', 'layerScatter', 0, 0.4, 0.01, 'none'],
        ],
        // V10: true-3D depth. Per-layer values are recomputed every frame.
        'Depth & focus': [
            // V10.1: blur amount (0 = razor sharp) + depth of the sharp zone. Key B cycles looks.
            ['depthOfField (0=sharp)', 'depthOfField', 0, 1.5, 0.01, 'u'],
            ['focusRange (sharp zone)', 'focusRange', 0, 1, 0.01, 'none'],
            ['focusLayer (-1=auto)', 'focusLayer', -1, 7, 0.05, 'u'],
            ['depthFog', 'depthFog', 0, 1, 0.01, 'u'],
            ['frontDensity', 'frontDensity', 0.05, 1, 0.01, 'u'],
            ['backDensity', 'backDensity', 0.05, 1, 0.01, 'u'],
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
            ['layerDensityRamp', 'layerDensityRamp', 0, 1, 0.01, 'u'],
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
        // V10: final pass (cinematic: 0 = plain V9 output)
        'Cinematic': [
            ['cinematic (0/1)', 'cinematic', 0, 1, 1, 'u'],
            ['exposure', 'exposure', 0.3, 2, 0.01, 'u'],
            ['highlightKnee', 'highlightKnee', 0.4, 1, 0.01, 'u'],
            ['vignette', 'vignette', 0, 1, 0.01, 'u'],
            ['filmGrain', 'filmGrain', 0, 0.2, 0.005, 'u'],
            ['chromaticAberration', 'chromaticAberration', 0, 4, 0.05, 'u'],
            ['saturation', 'saturation', 0, 1.6, 0.01, 'u'],
            ['colorGrade', 'colorGrade', 0, 1, 0.01, 'u'],
            ['adaptiveQuality (0/1)', 'adaptiveQuality', 0, 1, 1, 'none'],
            ['adaptiveMinScale', 'adaptiveMinScale', 0.4, 1, 0.05, 'none'],
        ],
        // V10: walk the infinite Matrix (read live by the camera rig)
        'Navigation': [
            ['enableNavigation (0/1)', 'enableNavigation', 0, 1, 1, 'none'],
            ['navSpeed', 'navSpeed', 20, 600, 5, 'none'],
            ['navSprint', 'navSprint', 1, 8, 0.1, 'none'],
            ['navAccel', 'navAccel', 0.3, 10, 0.1, 'none'],
            ['speedFov', 'speedFov', 0, 30, 0.5, 'none'],
            ['navBanking', 'navBanking', 0, 3, 0.05, 'none'],
        ],
        'Effects': [
            ['bulletTimeScale', 'bulletTimeScale', 0.01, 0.5, 0.01, 'none'],
            ['bulletTimeOrbit', 'bulletTimeOrbit', 0, 30, 0.5, 'none'],
            // V10.1: 0 = auto (written by the rain when its glyphs allow it), 1 = rain, 2 = free lattice
            ['titleMode (0=auto 1=rain 2=free)', 'titleMode', 0, 2, 1, 'none'],
            ['titleHold', 'titleHold', 1, 15, 0.5, 'none'],
            ['autopilot (0/1)', 'autopilot', 0, 1, 1, 'none'],
            ['autopilotDelay', 'autopilotDelay', 5, 180, 1, 'none'],
        ],
    };

    const COLORS = [
        ['matrixColor', 'Rain'],
        ['errorColor', 'Error'],
        ['decryptColor', 'Decrypt'],
        ['destructColor', 'Destruct'],
        ['fogColor', 'Fog'],
        ['titleColor', 'Title'],
        ['surgeColor', 'Surge'], // V11: null = "auto" (each line's own white-hot color)
    ];

    // Keys included in the config export (diagnostic tools are excluded)
    const EXPORT_SKIP = new Set(['autoSway', 'textureMipmaps', 'diagMode']);

    // Options stored as strings, driven by an integer slider
    const ENUMS = { glyphSet: ['film', 'legacy'], titleMode: ['auto', 'rain', 'free'] };
    const enumIndex = (key, v) => {
        const list = ENUMS[key];
        if (typeof v === 'number') return Math.max(0, Math.min(list.length - 1, Math.round(v)));
        const i = list.indexOf(v);
        return i < 0 ? 0 : i;
    };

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
            '<div id="mx-head"><b>MATRIX CONFIG</b><span id="mx-fps" title="frame rate \u00b7 particle slots \u00b7 render scale (adaptive quality)"></span>' +
            '<button id="mx-collapse" title="Collapse">–</button></div>' +
            '<div id="mx-body"></div>';
        document.body.appendChild(panel);
        const body = panel.querySelector('#mx-body');

        /* ---- one slider row ---- */
        const rowSync = []; // re-sync sliders after a preset changes the config
        const refreshRows = () => rowSync.forEach(fn => fn());
        const mkRow = (label, key, min, max, step, action) => {
            let val = cfg[key];
            const autoKey = key === 'slotJitter' || key === 'focusLayer' || key === 'layerSpacing';
            if (autoKey && (val === null || val === undefined)) val = key === 'layerSpacing' ? 0 : -1;
            if (ENUMS[key]) val = enumIndex(key, val);
            if (typeof val === 'boolean') val = val ? 1 : 0; // boolean options as 0/1

            const row = document.createElement('div');
            row.className = 'mx-row';
            const shown = () => {
                let v = cfg[key];
                if (autoKey && (v === null || v === undefined)) return 'auto';
                return (typeof v === 'number') ? round3(v) : String(v);
            };
            row.innerHTML = '<label><span>' + label + '</span><b></b></label>' +
                '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '">';
            const slider = row.querySelector('input');
            const out = row.querySelector('b');
            out.textContent = shown();
            rowSync.push(() => {
                let v = cfg[key];
                if (autoKey && (v === null || v === undefined)) v = key === 'layerSpacing' ? 0 : -1;
                if (ENUMS[key]) v = enumIndex(key, v);
                if (typeof v === 'boolean') v = v ? 1 : 0;
                slider.value = v;
                out.textContent = shown();
            });

            // Hand the keyboard back to the rain once the drag is over (arrow
            // keys / shortcuts would otherwise keep driving the slider)
            slider.addEventListener('change', () => slider.blur());
            slider.addEventListener('input', () => {
                let v = parseFloat(slider.value);
                if ((key === 'slotJitter' || key === 'focusLayer') && v < -0.5) cfg[key] = null;
                else if (key === 'layerSpacing' && v <= 0) cfg[key] = null;
                else if (ENUMS[key]) cfg[key] = ENUMS[key][enumIndex(key, v)];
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

        // Keyboard shortcuts (layer presets, depth-of-field looks) change the
        // config too: the rain calls this so the sliders follow
        rain.onConfigChange = refreshRows;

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
        // A null color means "auto" (V10.2 fogColor: null = the rain's own
        // color): the swatch shows the color in use, the label says auto
        const effColor = key => cfg[key] ?? ((key === 'fogColor' || key === 'surgeColor') ? cfg.matrixColor : 0);
        const colorLabel = key => (cfg[key] === null || cfg[key] === undefined) ? 'auto' : hex6(cfg[key]);
        COLORS.forEach(([key, label]) => {
            const row = document.createElement('div');
            row.className = 'mx-color';
            row.innerHTML = '<span>' + label + ' <b>' + colorLabel(key) + '</b></span>' +
                '<input type="color" value="' + cssHex(effColor(key)) + '">';
            const input = row.querySelector('input');
            const out = row.querySelector('b');
            input.addEventListener('input', () => {
                cfg[key] = parseInt(input.value.slice(1), 16);
                out.textContent = hex6(cfg[key]);
                rain.applyUniforms();
                refreshRows(); // an "auto" swatch follows the rain color
            });
            rowSync.push(() => { input.value = cssHex(effColor(key)); out.textContent = colorLabel(key); });
            cwrap.appendChild(row);
        });
        body.appendChild(cwrap);
        ch.addEventListener('click', () => {
            const closed = cwrap.style.display === 'none';
            cwrap.style.display = closed ? '' : 'none';
            ch.classList.toggle('closed', !closed);
        });

        /* ---- buttons ---- */
        // V10 depth presets (same as keys 1..8, 0 = the page config)
        if (typeof rain.setLayers === 'function') {
            const row = document.createElement('div');
            row.className = 'mx-presets';
            for (let n = 0; n <= 8; n++) {
                const b = document.createElement('button');
                b.className = 'mx-btn';
                b.textContent = n === 0 ? 'C' : String(n);
                b.title = n === 0 ? 'Back to the page config' : 'Depth preset: ' + n + ' layer' + (n > 1 ? 's' : '');
                b.addEventListener('click', () => { rain.setLayers(n); refreshRows(); });
                row.appendChild(b);
            }
            body.appendChild(row);
        }
        if (typeof rain.playTitle === 'function') {
            const tBtn = document.createElement('button');
            tBtn.className = 'mx-btn';
            tBtn.textContent = 'PLAY TITLE';
            tBtn.addEventListener('click', () => rain.playTitle());
            body.appendChild(tBtn);
            const cBtn = document.createElement('button');
            cBtn.className = 'mx-btn';
            cBtn.textContent = 'RESET CAMERA';
            cBtn.addEventListener('click', () => rain.resetCamera());
            body.appendChild(cBtn);
        }
        // V11: a wave of light from a random point of the field (key G: from the pointer)
        if (typeof rain.triggerSurge === 'function') {
            const sBtn = document.createElement('button');
            sBtn.className = 'mx-btn';
            sBtn.textContent = 'SURGE';
            sBtn.title = 'A wave of light crosses the rain (key G fires one from the pointer)';
            sBtn.addEventListener('click', () => rain.triggerSurge(null, 1.15));
            body.appendChild(sBtn);
        }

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
            const g = rain.atlasGrid || 16, cs = src.width / g;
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
            const vcs = size / g; // (V10: 9x9 SDF cells)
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
                else if (typeof v === 'string') v = "'" + v + "'";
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
                let txt = Math.round(frames * 1000 / (now - last)) + ' FPS';
                if (rain.stats && rain.stats.particles) txt += ' \u00b7 ' + Math.round(rain.stats.particles / 1000) + 'k';
                // adaptive quality at work: the render scale it chose
                if (rain.renderScale && rain.renderScale < 0.995) txt += ' \u00b7 ' + Math.round(rain.renderScale * 100) + '%';
                fpsEl.textContent = txt;
                frames = 0; last = now;
            }
            requestAnimationFrame(fpsLoop);
        })(last);
    }

    window.MatrixControlPanel = { attach };
})();
