# THE ULTIMATE MATRIX RAIN

> *"The Matrix has you... Follow the white rabbit. But not too closely, or you'll miss the glitch."*


## The Story Behind the Code

In the depths of the Matrix, the Architect sits beyond the simulation, oversees the perfect creation, surrounded by flickering screens. 

On another side in reality, Tank is watching the same thing, but for him it's Matrix code flowning. Something's wrong, it's too chaotic, too unreadable. An Operator has been asking for a better version to the Rebels Operator Division for a long time, one where the characters are clear, where the symbols are decipherable, where the data flows in perfect harmony.

So we had an idea and find out that the Matrix isn't meant to be read in cerebral pain, it's meant to be experienced like art. So we've created **The Ultimate Matrix Rain**, a 2.5D WebGL masterpiece that lets you *see* the code, *feel* the glitch, and *understand* the chaos and move around in the matrix infinity.

When you click on the screen, the Matrix glitches because you can't access it. Why? Because the Matrix is a simulation of reality, and the Architect's secrets are meant to remain hidden. You can *see* it, but you can't *access* it. That's the point to to preserve the illusion.

This Matrix Rain is available as a web component (see below) or a screensaver for linux GNOME (see sreensaver dir).

---

## Features & Glitches

- **More than a regular Matrix rain, this is a real matrix engine.**
- **2.5D WebGL Rendering**: Experience the Matrix in a new dimension with depth and perspective.
- **Dynamic Glitch Effects**: Click anywhere to trigger a glitch, but don't expect to gain access.
- **FOV Warp**: Double-tap to warp your view into the Matrix's core. If you are really trying to enter.
- **Scanning Lines**: Scanlines add that classic CRT feel to your experience.
- **Bloom Effects**: The Matrix glows with a soft, neon light that makes everything pop.

Matrix code rain in 2.5D WebGL (Three.js), rendered as a single shader-driven `gl.POINTS` particle field: multi-layer parallax, fading tails, decrypting
heads, destruction flashes, red error lines, bloom, click glitch, double-click FOV warp, and mouse/touch camera sway. Plus a "water" mouse effect spherical lens (that takes priority over the repulsion), a click wave, an optional "Wake up, Neo" intro with progressive back-to-front layer reveal, and living tails like in the movie: glyphs that "adjust" intermittently on some columns, and fall-speed deviations between columns.

---

## JavaScript Configuration

The Ultimate Matrix Rain is highly configurable. You can create multiple rain on the same page, run it full screen or in specific div. Here's what each parameter does:

```javascript
// Create a new Matrix Rain
new MatrixRain('matrixOneLayer', {
    // --- LAYER
    layers: 1, // limit: 11
    volumeHeight: 1200,
    frontLayerSize: 28,
    sizeRatio: 0.6,
    frontOpacity: 1,
    // --- TAIL
    matrixColor: 0x19e88e, // ghost white "#3ff3ee3" , flash green 0x00ff44 , blue 0x0088ff, purple 0x6600cc, ice 0xee0f0, matrix green 0x00ff64
    tailLength: 18,
    tailParallax: 0.4,
    tailFade: 0.7,   // 1.0 = full progressive fade (anti-saturation) | 0.0 = solid stroke
    charRerollRate: 1.0, // how often characters regenerate
    // --- TAIL SCRAMBLE ("adjusting variables", like the movie)
    tailScrambleRate: 0.4,   // fraction of columns affected
    tailScrambleDensity: 0.4, // fraction of glyphs affected on those columns
    tailScrambleBurst: 0.35,  // fraction of the cycle spent fast-scrolling
    slotJitter: null, // lateral play inside the lane (0 = perfect rail, 0.7 = loose)
    //     null = auto: 0 if layers<=1, else 0.7
    //     set a value (e.g. 0.15) to force it regardless of layer count
    // --- DROP SPEED
    baseDropSpeed: 80,
    speedParallax: 45,
    // --- Some columns fall faster / slower (like the movie)
    speedVariationRate: 0.45,   // fraction of "free" columns
    speedVariationAmount: 0.85,// max deviation ±35%
    speedVariationParallax: 0, // 0 = all layers | 0.3 = damped background
    // --- SPACING (0.8 = legacy; lower = tighter grid)
    glyphSpacingX: 0.35, // between columns
    glyphSpacingY: 0.35, // inside a column (fills the gaps of 1-layer configs)
    // --- BLOOM
    bloomStrength: 2,
    bloomRadius: 0.4,
    bloomThreshold: 0.15,
    bloomGradientSize: 0.55, // (legacy 'gradientSize') fraction of the line above the bloom threshold
    // --- MATRIX ERRORS
    errorRate: 0.001,      // chance for a fully red line
    errorRateGlitchingChar: 0.5,
    partialErrorRate: 0.01,    // chance for a PARTIAL repairing line
    partialErrorSize: 0.4,     // fraction of the line that is red during the glitch
    errorColor: 0xff0000,  // pure red
    // --- DECRYPT HEAD
    decryptColor: 0xff3ee3,   // decrypt flash color (pink/magenta)
    // For a true "ghost white", try 0xe3f3ee instead.
    decryptStrength: 1.1,     // emissive intensity -> head bloom
    decryptMix: 0.8,          // 0 = line color, 1 = pure decryptColor
    decryptFlashSize: 0.2,    // flash length (in characters)
    decryptScrambleSize: 1.2, // scramble zone length (in characters)
    // --- DESTRUCT TAIL
    destructColor: 0xffffff,
    destructStrength: 1,
    destructMix: 0,
    destructFlashSize: 1,   // destruction flash length (in characters)
    destructAlphaBoost: 0,  // minimum flash opacity against the faded tail
    // --- RAIN DENSITY
    layerRainPerc: 0.7,    // fraction of columns raining at once (0..1)
    layerDensityRamp: 1, // 1 = exponential growth | 0 = flat count (= layer 0)
    repulsionRadius: 0, // size of the mouse fluid repulsion bubble
    repulsionDepth: 0,   // force fades to 0% by this layer
    // --- WATER FX — spherical lens (takes priority over repulsion) ---
    enableWaterFX: true, // quick kill switch (waterRadius > 0 also required)
    waterRadius: 80,   // bubble radius (world units)
    waterStrength: 12,  // slide around the sphere (keep subtle)
    waterMagnify: 0.4,  // glyph magnification at the bubble core
    waterGlow: 1.1,     // glow at the bubble core
    waterEdgeBlur: 0.6, // rim blur (dissolves the sphere's hard ring)
    waterDepth: 2.5,    // depth attenuation (like repulsionDepth)
    enableRepulsionFX: true, // repulsion kill switch (inactive here: radius 0)
    // --- CLICK WAVE (swell -> deflate -> wave, overlays the glitch) ---
    clickWave: true,
    waterWaveStrength: 1.5,
    waterWaveSpeed: 550,  // wave expansion speed (world units/s)
    // --- "WAKE UP, NEO" INTRO ---
    introEnabled: true,  // false = direct start
    wakeupName: 'Neo',
    // introMessages: ['Wake up, {name}...', '...'], // override the movie script
    introCharDelay: 90,   // typing speed (ms/character, auto jitter)
    introHoldDelay: 1600, // pause between lines (ms)
    introLayerRamp: true, // layers lit one by one, back to front
    introLayerDelay: 700, // (with layers: 1 the ramp has a single step — raise
    //                       'layers' to watch the depth build up)
    ... and more
});
```
This configuration will give you a classic one layer matrix. Like in matrix 1 movie.

---

## The Architecture Secret

Tank just wanted a clean, readable Matrix, but we gave him something better: a simulation that feels alive. An engine where he can set everything. The characters fall, the trails flow, and the distortions are real. You can see it, but you can’t touch it.

So, what’s the secret? It’s not just about reading the code—it’s about feeling its rhythm. And that’s exactly what this Matrix Rain does.

---

## How to Use

1. **Move your mouse** to pan around the Matrix.
2. **Click** anywhere to trigger a glitch.
3. **Double-click** to warp into the Matrix.

**Mouse or Touch** it works on desktop and mobile devices.

---

## The Final Thought

The Matrix is not a place. It’s a system. We’ve built an experience that shows it for what it really is: a beautiful, chaotic, and deeply immersive digital reality.

---

## Author note

I made a complete pack with screensaver and shadertoy :
- For sceensaver see the `screensaver/` dir.
- [Shadertoy Pixel Rain](https://www.shadertoy.com/view/Nfc3zN)
- [Shadertoy Rain](https://www.shadertoy.com/view/sc33R4)

Linux screen saver is in final testing and coming soon.

---

## Files

| File | Role |
|---|---|
| `ultimate-matrix-rain.html` | The full, self-contained rain (release). No local dependency. |
| `control-panel.js` | Optional control panel (playground). CSS auto-injected. |
| `README.md` | This document. |

Three.js is loaded from unpkg through an importmap: an internet connection is
required (or replace the importmap with a local copy).

## Quick start

Open `ultimate-matrix-rain.html` in a browser. That's it.

Configuration lives at the bottom of the file, in the call:

```js
new MatrixRain('matrix1', {
    layers: 1,
    matrixColor: 0x19e88e,
    // ... every option below
});
```

Any omitted option takes its default value (defined at the top of the class).

## Enabling the playground (control panel)

1. In the `<head>`, uncomment:
   ```html
   <script src="control-panel.js"></script>
   ```
2. In the config, set:
   ```js
   controlPanel: true,
   ```

The panel lets you tune **every** parameter live (sliders + color pickers),
shows the FPS, inspects the character atlas, and the **COPY CONFIG** button
copies a JS literal ready to paste as-is into
`new MatrixRain('matrix1', { ... })`: tune in the playground, paste into the
release, done.

In release mode (script commented out + `controlPanel: false`), the rain has
strictly no dependency on the panel.

---

## Configuration reference

The values shown are those of the example config in the file.

### Control panel & diagnostics

| Option | Default | Description |
|---|---|---|
| `controlPanel` | `false` | Attaches the panel if `control-panel.js` is loaded. Otherwise, a simple console warning. |
| `diagMode` | `0` | Diagnostic mode (see the dedicated section below). `0` = normal rendering. |
| `autoSway` | `0` | Constant tiny camera oscillation (amplitude in world units). Reveals sub-pixel instabilities without touching the mouse. `0` = off. |
| `textureMipmaps` | `1` | `1` = mipmapped atlas (default, stable under minification). `0` = raw LinearFilter (A/B comparison; the character draw is preserved across the toggle). |

### Layers & size

| Option | Default | Description |
|---|---|---|
| `layers` | `1` | Number of depth layers (1 to ~11). Each layer recedes by 150 units and shrinks by `sizeRatio`. |
| `frontLayerSize` | `20` | Glyph size (px) of the front layer. Deeper layers are `frontLayerSize * sizeRatio^layer`. |
| `sizeRatio` | `0.6` | Per-layer shrink factor (0.3–0.95). Close to 1 = gentle depth; small = strong perspective. |
| `frontOpacity` | `1` | Opacity of the front layer only. `< 1` makes it ghostly in front of the back layers. |
| `slotJitter` | `null` | Lateral play of a column inside its lane (0–1). `0` = perfect rail, `0.7` = loose organic grain. `null` = auto: `0` if `layers <= 1`, else `0.7`. In the panel, `-1` = auto. |
| `volumeHeight` | *(auto)* | Height of the fall volume. **Recomputed automatically** from the FOV and `layers` — the passed value is ignored. |

### Tail

| Option | Default | Description |
|---|---|---|
| `matrixColor` | `0x19e88e` | Base rain color. Examples: matrix green `0x00ff64`, blue `0x0088ff`, purple `0x6600cc`. |
| `tailLength` | `18` | Tail length, in characters. |
| `tailParallax` | `0.4` | Tail-length compensation across depth. `0` = uniform tails, `1` = full exponential compensation (`1/sizeRatio^layer`). |
| `tailFade` | `0.7` | Alpha fade along the tail. `1` = full progressive fade (anti-saturation), `0` = solid opaque stroke. |
| `charRerollRate` | `1.0` | How often characters regenerate. `0` = frozen, `1` = new every pass, `0.3` ≈ one pass out of three. |
| `tailScrambleRate` | `0` | Fraction of columns whose glyphs "adjust" (see the Tail scramble section). `0` = off. |
| `tailScrambleDensity` | `0.3` | Fraction of glyphs affected on those columns. |
| `tailScrambleBurst` | `0.15` | Fraction of the cycle spent fast-scrolling (0..0.9). Each glyph has its own period: 1.2 to 3.4 s. |
| `repositionDrops` | `true` | Each column respawns at a random X (inside its lane) on every pass. |

### Glyph

| Option | Default | Description |
|---|---|---|
| `glyphAlphaCutoff` | `0.05` | Low glyph cutout threshold on the texture (replaces a hard `0.3` threshold). Raise it if characters get a dark halo, lower it if very thin glyphs get too thin. |
| `glyphEdgeSoftness` | `0.3` | Width of the `smoothstep` ramp above the threshold. Small = crisp edges, large = soft edges. Never set `0` (equal bounds = undefined GLSL behavior). |

### Speed

| Option | Default | Description |
|---|---|---|
| `baseDropSpeed` | `80` | Fall speed of the front layer (world units/s). Each column adds a random +0–25. |
| `speedParallax` | `45` | Slowdown per layer: `speed = base − layer × speedParallax` (floored at 20). Large = very slow background, strong depth effect. |
| `speedVariationRate` | `0` | Fraction of "free" columns whose speed deviates boldly (rolled at `rebuild()`). `0` = off, only the built-in +0–25 micro-jitter remains. |
| `speedVariationAmount` | `0.35` | Max deviation of free columns, as a fraction of their speed (±35% by default, floored at 15 u/s). |
| `speedVariationParallax` | `0` | Per-layer attenuation of the deviation, in the spirit of `speedParallax`: `amplitude = amount × max(0, 1 − layer × this)`. `0` = all layers at full strength. The deviation being multiplicative, the *absolute* gap already shrinks with depth; this also damps the *relative* gap. |
| `glyphSpacingX` | `0.8` | Horizontal spacing between columns, as a factor of `pixelSize` (`0.8` = the historical hard-coded value, bit-identical rendering). `pixelSize` is in screen pixels while spacing lives in world units, so `0.8` leaves ~55% empty space in the foreground — visible on 1-layer configs, filled in by the background on 8. Lower toward `0.5` for a tight grid. Rebuild. **Perf: particles scale with 1/(X×Y).** |
| `glyphSpacingY` | `0.8` | Same, vertical spacing inside a column. Spacing stays proportional to `pixelSize` (which shrinks per layer via `sizeRatio`): the 3D logic is unchanged, only the factor is configurable. |

### Bloom

The bloom pass (UnrealBloom) is **global to the frame**; what differentiates
each effect's bloom is its emissive intensity (`decryptStrength`,
`destructStrength`, tail gradient) relative to `bloomThreshold`.

| Option | Default | Description |
|---|---|---|
| `bloomStrength` | `2` | Halo intensity. |
| `bloomRadius` | `0.4` | Halo spread. |
| `bloomThreshold` | `0.15` | Minimum brightness to bloom. Low = everything glows, high = only the heads glow. |
| `bloomGradientSize` | `0.55` | Fraction of the tail over which brightness decays — controls how much of the line stays above the bloom threshold. `0` = only the head blooms, `1` = the gradient spans the whole line. (The legacy name `gradientSize` is accepted for backward compatibility.) |

### Matrix errors

| Option | Default | Description |
|---|---|---|
| `errorRate` | `0.001` | Probability of a column being a fully red error line. |
| `errorRateGlitchingChar` | `0.5` | Within an error line, fraction of characters scrambling continuously. |
| `partialErrorRate` | `0.01` | Probability of a "repairing" line: a glitched red band travels up the line. |
| `partialErrorSize` | `0.4` | Size of the red band (fraction of the tail). |
| `errorColor` | `0xff0000` | Error color. |

### Decrypt head (flash at the bottom of the line)

| Option | Default | Description |
|---|---|---|
| `decryptColor` | `0xff3ee3` | Head flash color (pink/magenta here; for a true ghost white, try `0xe3f3ee`). |
| `decryptStrength` | `1.1` | Emissive intensity of the head (drives its bloom). `< 1` = calm head. |
| `decryptMix` | `0.8` | Color mix: `0` = line color, `1` = pure `decryptColor`. |
| `decryptFlashSize` | `0.2` | Length of the bright flash (in characters). |
| `decryptScrambleSize` | `1.2` | Length of the character-scrolling zone (in characters). |

### Destruct tail (flash at the top of the line)

| Option | Default | Description |
|---|---|---|
| `destructColor` | `0xffffff` | End-of-tail flash color. |
| `destructStrength` | `1.8` | Emissive intensity (drives its bloom). |
| `destructMix` | `0.8` | Color mix, like `decryptMix`. |
| `destructFlashSize` | `1.5` | Flash length (in characters). |
| `destructAlphaBoost` | `0.8` | Minimum flash opacity against the faded tail (keeps it visible even at the end of the fade). |

> **Turning the destruct off cleanly** (e.g. for a movie-faithful look, which
> has no destruction flash): do **not** set `destructStrength: 0` — the flash
> would turn black (`flashColor = mix(color, destructColor, destructMix) ×
> destructStrength`) and *darken* the top of the lines. The proper
> neutralization: `destructMix: 0` (flash = body color) +
> `destructStrength: 1.0` (neutral intensity) + `destructAlphaBoost: 0` (no
> opacity boost). The flash becomes identical to the tail: invisible and
> bloom-free. The same logic applies to the decrypt head (`decryptMix: 0`,
> `decryptStrength: 1.0`).

### Rain density

| Option | Default | Description |
|---|---|---|
| `layerRainPerc` | `0.7` | Fraction of columns raining at once (0–1, per layer). Rolled per pass: a "silent" column skips its whole pass, no line ever vanishes mid-fall. |
| `layerDensityRamp` | `1` | Column-count growth across layers. `1` = exponential growth (dense back, sparse front), `0` = same count everywhere (that of layer 0). Also reduces the particle count accordingly (perf). |

### Interaction

| Option | Default | Description |
|---|---|---|
| `enableMoveFX` | `true` | Camera sway with the mouse / touch slide. |
| `enableClickFX` | `true` | Click/tap glitch, double-click FOV warp (and the `clickWave`, which shares the same click). |
| `enableRepulsionFX` | `true` | Repulsion kill switch (the effect also needs `repulsionRadius > 0`). |
| `maxPanX` / `maxPanY` | `85` / `20` | Max camera sway amplitude (world units). |
| `repulsionRadius` | `0` | Radius of the fluid repulsion bubble around the mouse. `0` = disabled (and the computation is fully short-circuited in the shader — see the NaN note in the changelog). |
| `repulsionDepth` | `0` | Attenuation depth: the force drops to 0 beyond this layer. |

### Water FX

A "water" alternative to the repulsion: a **spherical lens**. Displacement
follows a bell profile `sin(π·d/R)`: **zero at the center** (top of the
sphere), maximal at mid-radius, zero at the rim — glyphs *flow around* the
bubble instead of being pushed away from the center. At the bubble core,
instead of displacement: glyph **magnification** (`gl_PointSize` only —
`vSize` stays the raw attribute, the fragment's tail math is untouched) and a
**glow** that feeds the bloom.

The fluid feel comes from three things: mouse position **smoothed every
frame** (the wake trails behind the cursor), intensity that **ramps up while
the mouse moves then fades** ~2.5 s after it stops (`uMouseK`), and the
continuous profile (no break on the axes, unlike the repulsion's `sign()`).
Everything runs *after* the rain math.

**Priority**: when water is active, the repulsion branch is short-circuited in
the shader — both configs can coexist without ever interfering.

| Option | Default | Description |
|---|---|---|
| `enableWaterFX` | `true` | Kill switch for the whole water effect (bubble + wave). The effect also needs `waterRadius > 0`. |
| `waterRadius` | `0` | Bubble radius (world units). `0` = off (the repulsion takes over if it is active). |
| `waterStrength` | `12` | Spherical slide amplitude. Deliberately subtle: above ~25 the characters spread too far apart again. |
| `waterMagnify` | `0.5` | Glyph magnification at the bubble core (`0` = off). |
| `waterGlow` | `1.2` | Glow at the bubble core (drives its bloom). `0` = none. |
| `waterEdgeBlur` | `0` | Lens rim blur (0..1). Dissolves the hard ring at the sphere boundary: rim glyphs are **truly blurred** by a 9-tap gaussian mini-kernel on the atlas (radius ∝ intensity, up to ~18% of the cell, samples clamped inside the cell — no bleeding onto neighboring characters), + opacity feather + slight size bleed. No post-processing, zero cost outside the rim band (branch). Bell profile centered on the rim, zero before mid-radius — the center keeps its magnifier sharpness. `1` = wide blur spilling beyond the rim. Also applies to the click swell bubble. Note: widening the cutout threshold alone is invisible on the atlas's steep gradients — only multi-tap truly blurs a sprite. |
| `waterDepth` | `2.5` | Per-layer attenuation, same semantics (and same NaN guard) as `repulsionDepth`. |

### Click wave

Like a pebble in water, in three phases: the bubble **swells** at the click
point (~0.25 s, same spherical lens as the mouse: slide + magnification +
glow), **deflates**, and at the swell peak a **ring wave** travels outward —
crest + trough (cosine under a gaussian envelope) decaying exponentially
(~2 s). It **overlays** the existing glitch (same `pointerdown`, so it needs
`enableClickFX`, and the `enableWaterFX` kill switch also cuts it).

| Option | Default | Description |
|---|---|---|
| `clickWave` | `false` | Enables the click/tap wave. |
| `waterWaveStrength` | `1.5` | Amplitude (swell + wave). |
| `waterWaveSpeed` | `550` | Wave expansion speed (world units/s). |

*(Backward compatibility: the earlier names `clickShock`, `shockStrength` and
`shockSpeed` are still accepted.)*

### Tail scramble — "adjusting variables"

Movie detail: the head writes, most tail glyphs stay stable, but on *some*
columns *some* glyphs adjust intermittently — a fast-scrolling **burst**
(~0.2–0.5 s), then the glyph **settles on a new character** for 1 to 3 s, then
bursts again. Different from `charRerollRate` (changes between passes) and
from the red errors (continuous scramble).

Selection by column hash (`tailScrambleRate`) then glyph hash
(`tailScrambleDensity`), both stable over time; each chosen glyph has its own
period and phase (nothing looks synchronized). The head's scramble zone is
excluded — the decrypt keeps its territory. It all lives in the fragment
shader where `charIdx` is decided: tunable live, zero impact on the rain math.

### "Wake up, Neo" intro

Replays the opening screen of The Matrix: black screen, blinking block cursor,
then the messages typed letter by letter with human hesitation (jitter +
pauses on punctuation). Skippable with a click or any key. During the intro,
the click glitch is disarmed (clicking skips instead).

At the end, if `introLayerRamp` is on, the layers light up one by one **from
back to front** through a reveal curtain (the `uRevealMin` uniform, same
mechanics as `layerRainPerc`): the final geometry is built upfront with the
user config — no `rebuild()`, no `volumeHeight` jump, zero GPU cost, and
nothing to "apply" at the end of the ramp.

| Option | Default | Description |
|---|---|---|
| `introEnabled` | `false` | Enables the intro. `false` = direct start. |
| `wakeupName` | `'Neo'` | Name injected into the default messages. |
| `introMessages` | `null` | Script override: array of strings, `{name}` replaced by `wakeupName`. `null` = the movie script. |
| `introCharDelay` | `90` | Average delay per character (ms); automatic ±60% jitter. |
| `introHoldDelay` | `1600` | Pause after each line before it is cleared (ms). |
| `introLayerRamp` | `true` | Progressive layer reveal at the end of the intro. |
| `introLayerDelay` | `700` | Delay between two layers (ms). Skipping the intro speeds the ramp up (×0.4). |

---

## Diagnostic modes (`diagMode`)

A stage-isolation tool: when an artifact shows up, raise the mode step by
step; the level at which the artifact disappears points at the culprit.

| Mode | Effect | If the artifact disappears here… |
|---|---|---|
| `0` | Normal rendering. | — |
| `1` | Solid squares (texture/glyph bypass). | …the cause is the atlas / sampling / glyph cutout. |
| `2` | 1 + full alpha (tail-fade bypass). | …the cause is the fades/alphas. |
| `3` | 2 + `layerRainPerc` forced to 100% + mouse FX off. | …the cause is the density or the mouse FX. |
| `4` | 3 + glitch/tear off (no displacement at all). | …the cause is a vertex displacement. |
| `5` | **Sampler X-ray**: all particles shown, gray = texel brightness, **red** = sample below the threshold. | (direct visualization) |
| `6` | Like 5, sampled at LOD 0 (mip chain bypassed). | …the mipmap chain is the culprit. |
| `7` | Atlas cell identity (R = column, G = row). | (a weird color = degenerate `charIdx` index) |

The panel additionally offers: **INSPECT ATLAS** (shows the real atlas,
detects and lists empty cells), **NEW ATLAS DRAW** (redraws 256 random
characters), and the constant-content `textureMipmaps` toggle.

---

## API (console / integration)

```js
const rain = new MatrixRain('matrix1', { /* config */ });
rain.config.tailLength = 30; rain.applyUniforms(); // "hot" parameters
rain.config.layers = 4;      rain.rebuild();       // geometry parameters
rain.refreshAtlas();      // recreates the atlas (same draw)
rain.refreshAtlas(true);  // recreates the atlas (new draw)
```

Rule of thumb: colors, tails, bloom, errors, flashes, density
(`layerRainPerc`), mouse FX → `applyUniforms()` is enough. Layers, sizes,
speeds, `layerDensityRamp`, `slotJitter` → `rebuild()`. The control panel
automatically issues the right call.

---

## Controls

| Input | Action |
|---|---|
| `←` `↑` `↓` `→` / `WASD` | Walk the Matrix (**ZQSD on AZERTY**: physical keys are used) |
| `E` / `Q` (`E` / `A` on AZERTY), `PgUp` / `PgDn` | Rise / sink |
| `Shift` | Sprint (the field of view widens with speed) |
| Mouse wheel | Dolly forward / back |
| `Space` (hold) | Bullet time |
| `1` … `8` | Live depth presets (`1` = classic film) |
| `0` | Back to the page config |
| `T` | Title written by the rain (ignored while one is still forming) |
| `F` | Rack focus (auto / front / back / middle) |
| `B` | Depth-of-field looks: sharp → subtle → cinematic → dreamy (multi-layer) |
| `G` | V11. A surge of light from the pointer |
| `R` | Reset the camera |
| Click or tap / double-click or double-tap | Glitch + wave / warp **toward the pointer** (V10.1: the tunnel converges on the clicked point; multi-layer: the warp dashes toward it). On touch screens only a tap glitches; sliding a finger sways the camera. |
| `P` | Show / hide the control panel |
| `H` | Help overlay |

After `autopilotDelay` seconds without input, the camera takes over with a
slow cinematic drift (multi-layer: a slow flight through the layers with
occasional focus pulls). Any input gives control back.



## Release notes

- **V10 is about light**: glyphs that glow like neon tubes, layers that hide each other, a deep field that cools down with distance, lens streaks, a drifting atmosphere and waves of light crossing the rain.

- **V9.4 — living tails (movie fidelity).** (1) *Tail scramble* — on a
  fraction of columns, a fraction of glyphs follows a burst-then-settle cycle
  onto a new character (1.2–3.4 s period per glyph, offset phases); grafted in
  the fragment where `charIdx` is decided, decrypt zone excluded. (2)
  *Per-column speed variation* — the built-in micro-jitter (+0–25 u/s) is
  kept, and a fraction of "free" columns additionally deviates by
  ±`speedVariationAmount`; purely an attribute roll at `rebuild()` (per-column
  speed already drives lap/reposition/reroll, so consistency by construction,
  zero shader change); `speedVariationParallax` attenuates the deviation per
  layer. (3) *Configurable spacing* — the two hard-coded `0.8` factors of the
  density formulas (spacing = `pixelSize × 0.8`) become `glyphSpacingX/Y`: the
  screen-pixels / world-units mismatch left ~55% empty space in the
  foreground, glaring on 1-layer configs; default `0.8` = bit-identical
  rendering, guard at 0.25 (perf: particles ∝ 1/(X×Y)). (4) *Lens rim blur*
  (`waterEdgeBlur`) — a true per-glyph blur: 9-tap gaussian kernel on the
  atlas (clamped inside the cell) + alpha feather + size bleed, bell-shaped
  around the sphere boundary, center untouched, zero post-processing. The
  first attempt (widening the cutout threshold alone) was imperceptible on
  the atlas's steep gradients: only multi-tap truly blurs a sprite.
- **V9.3 — water FX (spherical lens), click wave, intro.** The water mouse
  effect: a gaussian falloff pushing from the center spread the characters
  too much — replaced with a spherical lens `sin(π·d/R)`: zero displacement
  at the center, maximal at mid-radius, zero at the rim, with magnification
  (`gl_PointSize` only, `vSize` intact) and glow at the core. Mouse smoothed
  in the render loop + `uMouseK` intensity fade. Takes priority over the
  legacy repulsion, which remains available unchanged (`else if` in the
  shader: never both at once), each with its own kill switch (`enableWaterFX`
  / `enableRepulsionFX`). Three-phase click wave (swell → deflate → decaying
  crest+trough ring), overlaid on the glitch. Configurable "Wake up, Neo"
  intro with a back-to-front layer reveal curtain (`uRevealMin`) — chosen over
  a per-step `rebuild()`, which would have caused a micro-freeze and a
  `volumeHeight` jump on every layer. Mouse handlers now write to
  `mouseWorldTarget`; `animate()` copies it as-is (repulsion, behavior
  unchanged) or lerps it (water). No change to the rain math
  (lap/reroll/lanes/density intact).
- **V9.2 — tooling.** Diag modes 5–7 (sampler X-ray), atlas inspector,
  deterministic atlas (the character draw survives texture recreation),
  defensive integer snap of `charIdx`.
- **V9.1 — invisible characters (the big bug).** `smoothstep(a, b, x)` is
  undefined in GLSL when `a == b`. With `repulsionRadius: 0` and
  `repulsionDepth: 0`, the repulsion computation produced NaN positions on
  some particles depending on the driver: the point was not rasterized
  (invisible character regardless of its glyph), frozen at rest because
  `uMouseWorld` is only updated on mousemove, and flickering as soon as the
  mouse moved. The repulsion is now short-circuited when inactive and its
  bounds are guarded (`max(depth, 0.001)`).
- **V9 — soft glyph cutout.** The hard threshold
  `if (texColor.r < 0.3) discard;` is replaced with a low threshold +
  `smoothstep` ramp with renormalization: no more binary flip on
  mipmap-softened glyphs (a source of shimmering at the slightest movement).
- **V7** - The Ultimate Matrix Engine! Your can noz parameter nearby  everything.
- **V6** - Added the decrypting head and new settings. This is now a fully customisable Matrix Engine, The Ultimate Matrix Engine! 
- **V5** - I start adding what was missing, since I moved to a class structure in v4. Lots of subtle details and calibration.
- **V1-4** - This started for fun. We were making a Matrix Rain contest with a friend (who introduced the webgl and the beautiful destruct effect on the contest but in a too heavy way). Then v4 is the begin of a new story, and I decided to release this because I think it a cool work that Matrix Rain lover will approciate.

---

## Licence

GPL-3.0 license
