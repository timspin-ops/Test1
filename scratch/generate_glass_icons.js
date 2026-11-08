/**
 * High-DPI 3D Frosted Glass Icon Generator for Tinie
 * Renders 320x200 (16:10) 32-bit RGBA PNGs with:
 * - True multi-layer glassmorphic refraction, backdrop blur simulation,
 *   diagonal specular glass sheen, and 1.5px inner rim highlights
 * - Custom 3D translucent geometry for each therapeutic module
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const W = 320;
const H = 200;

// CRC32 table for PNG encoding
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c >>> 0;
}

function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const combined = Buffer.concat([typeBuf, data]);
    crcBuf.writeUInt32BE(crc32(combined), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
    const raw = Buffer.alloc(height * (width * 4 + 1));
    for (let y = 0; y < height; y++) {
        const rowStart = y * (width * 4 + 1);
        raw[rowStart] = 0; // filter type 0
        rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    const idat = zlib.deflateSync(raw, { level: 6 });
    const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    return Buffer.concat([
        sig,
        makeChunk('IHDR', ihdr),
        makeChunk('IDAT', idat),
        makeChunk('IEND', Buffer.alloc(0))
    ]);
}

// Math & SDF helpers
function clamp(v, lo = 0, hi = 1) {
    return v < lo ? lo : v > hi ? hi : v;
}
function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
}
function mix(a, b, t) {
    return a + (b - a) * t;
}
function sdRoundedBox(px, py, cx, cy, bw, bh, r) {
    const qx = Math.abs(px - cx) - bw + r;
    const qy = Math.abs(py - cy) - bh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
function sdCircle(px, py, cx, cy, r) {
    return Math.hypot(px - cx, py - cy) - r;
}
function sdRing(px, py, cx, cy, r, thickness) {
    return Math.abs(Math.hypot(px - cx, py - cy) - r) - thickness;
}
function sdSegment(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
}

// Blend a frosted glass layer onto [r, g, b, a] at pixel (x, y)
function applyGlassShape(state, dist, x, y, cx, cy, radiusScale, tintR, tintG, tintB, opacity = 0.42) {
    if (dist > 14 || opacity <= 0.005) return;
    const opScale = clamp(opacity / 0.42, 0, 1.5);
    // Soft drop shadow outside
    if (dist > 0) {
        const sh = Math.exp(-dist * 0.22) * 0.35 * opScale;
        state.r *= (1 - sh * 0.5);
        state.g *= (1 - sh * 0.5);
        state.b *= (1 - sh * 0.5);
        // Outer glow
        const glow = Math.exp(-dist * 0.18) * 0.32 * opScale;
        state.r += tintR * glow;
        state.g += tintG * glow;
        state.b += tintB * glow;
        return;
    }

    const cov = smoothstep(1.2, -1.2, dist);
    // Normal estimation from center & edge
    const nx = (x - cx) / (radiusScale || 60);
    const ny = (y - cy) / (radiusScale || 60);
    const lightDot = clamp((-nx * 0.65 - ny * 0.75), -1, 1);

    // Frosted glass body fill: refractive bright top-left, deep bottom-right
    const glassSheen = Math.pow(clamp(lightDot * 0.5 + 0.5, 0, 1), 2.2);
    const diagonalBand = Math.exp(-Math.pow((nx + ny * 0.85 - 0.15) * 2.6, 2)) * 0.38;

    const fillR = mix(tintR * 0.35 + 18, 245, glassSheen * 0.55 + diagonalBand);
    const fillG = mix(tintG * 0.35 + 28, 250, glassSheen * 0.55 + diagonalBand);
    const fillB = mix(tintB * 0.40 + 45, 255, glassSheen * 0.55 + diagonalBand);

    const alpha = clamp(opacity + glassSheen * 0.22 + diagonalBand * 0.25, 0, 0.88) * cov;
    state.r = mix(state.r, fillR, alpha);
    state.g = mix(state.g, fillG, alpha);
    state.b = mix(state.b, fillB, alpha);

    // Crisp 3D Glass Rim Highlight (strongest on top-left and bottom-right counter-rim)
    const rimFactor = Math.exp(-Math.pow((dist + 1.4) / 1.35, 2));
    const topRim = clamp(-nx * 0.6 - ny * 0.8, 0, 1);
    const botRim = clamp(nx * 0.6 + ny * 0.8, 0, 1) * 0.55;
    const rimIntensity = rimFactor * (0.35 + topRim * 0.85 + botRim * 0.45) * cov;

    const rimR = mix(tintR, 255, 0.65 + topRim * 0.35);
    const rimG = mix(tintG, 255, 0.65 + topRim * 0.35);
    const rimB = mix(tintB, 255, 0.75 + topRim * 0.25);

    state.r = mix(state.r, rimR, clamp(rimIntensity, 0, 0.95));
    state.g = mix(state.g, rimG, clamp(rimIntensity, 0, 0.95));
    state.b = mix(state.b, rimB, clamp(rimIntensity, 0, 0.95));
}

// Add glowing neon/plasma line or ring
function applyGlowCurve(state, dist, r, g, b, coreWidth = 1.6, glowStrength = 0.85) {
    if (dist > 28) return;
    const core = smoothstep(coreWidth, 0.0, dist);
    const midGlow = Math.exp(-Math.max(dist, 0) * 0.26) * glowStrength;
    const wideGlow = Math.exp(-Math.max(dist, 0) * 0.09) * (glowStrength * 0.35);

    state.r += r * (midGlow + wideGlow) + 255 * core * 0.75;
    state.g += g * (midGlow + wideGlow) + 255 * core * 0.75;
    state.b += b * (midGlow + wideGlow) + 255 * core * 0.75;
}

function renderIcon(config) {
    const buf = Buffer.alloc(W * H * 4);
    const cx = W * 0.5;
    const cy = H * 0.5;
    const [pR, pG, pB] = config.primary;
    const [sR, sG, sB] = config.secondary;
    const [tR, tG, tB] = config.tertiary || config.primary;

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;

            // Outer squircle card container (leaves 6px margin, smooth 24px radius, NO harsh neon border)
            const cardDist = sdRoundedBox(x, y, cx, cy, W * 0.5 - 6, H * 0.5 - 6, 22);
            if (cardDist > 1.5) {
                buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0; buf[idx + 3] = 0;
                continue;
            }
            const cardAlpha = smoothstep(1.2, -1.0, cardDist);

            // Base dark obsidian-sapphire glass background
            const nx = (x - cx) / (W * 0.5);
            const ny = (y - cy) / (H * 0.5);
            const rad = Math.hypot(nx * 0.85, ny);

            const bgGlow1 = Math.exp(- (Math.pow(nx + 0.22, 2) + Math.pow(ny + 0.18, 2)) * 2.1);
            const bgGlow2 = Math.exp(- (Math.pow(nx - 0.25, 2) + Math.pow(ny - 0.20, 2)) * 2.3);

            const state = {
                r: 6 + bgGlow1 * pR * 0.28 + bgGlow2 * sR * 0.24,
                g: 11 + bgGlow1 * pG * 0.28 + bgGlow2 * sG * 0.24,
                b: 22 + bgGlow1 * pB * 0.30 + bgGlow2 * sB * 0.26
            };

            // Subtle ambient glass grid/caustic shimmer in background
            const caustic = Math.sin(nx * 5.5 + ny * 3.5) * Math.cos(nx * 3.2 - ny * 4.8);
            if (caustic > 0) {
                state.r += caustic * pR * 0.04;
                state.g += caustic * pG * 0.04;
                state.b += caustic * pB * 0.05;
            }

            // Custom scene geometry
            config.draw(state, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB);

            // Outer Frosted Glass Container Specular Rim (delicate 1px top-left glass reflection, NOT a thick cyan box)
            const cardRim = Math.exp(-Math.pow((cardDist + 1.0) / 1.1, 2));
            const topLight = clamp(-nx * 0.45 - ny * 0.75 + 0.2, 0, 1);
            const bottomLight = clamp(nx * 0.4 + ny * 0.7, 0, 1) * 0.35;
            const rimAmt = cardRim * (0.14 + topLight * 0.52 + bottomLight * 0.25);

            state.r = mix(state.r, mix(pR, 255, 0.7), rimAmt);
            state.g = mix(state.g, mix(pG, 255, 0.7), rimAmt);
            state.b = mix(state.b, mix(pB, 255, 0.75), rimAmt);

            // Subtle top-left glass surface diagonal reflection across the whole tile
            const surfaceSheen = clamp(1 - (nx * 0.7 + ny * 1.1 + 0.55) * 1.4, 0, 1);
            state.r += surfaceSheen * 14;
            state.g += surfaceSheen * 18;
            state.b += surfaceSheen * 24;

            buf[idx]     = clamp(Math.round(state.r), 0, 255);
            buf[idx + 1] = clamp(Math.round(state.g), 0, 255);
            buf[idx + 2] = clamp(Math.round(state.b), 0, 255);
            buf[idx + 3] = clamp(Math.round(cardAlpha * 255), 0, 255);
        }
    }
    return encodePNG(W, H, buf);
}

// =========================================================================
// ICON SCENE DEFINITIONS (3D FROSTED GLASS + LUMINOUS FILAMENTS)
// =========================================================================
const SCENES = {
    // 1. Pitch Matching: Frosted glass acoustic lens + concentric harmonic rings + sine wave + glass sphere core
    pitch_matching: {
        primary: [0, 240, 255],
        secondary: [139, 92, 246],
        tertiary: [56, 189, 248],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB) {
            // Back frosted glass disc
            applyGlassShape(st, sdCircle(x, y, cx, cy, 66), x, y, cx, cy, 66, sR, sG, sB, 0.28);
            // Concentric luminous rings
            applyGlowCurve(st, sdRing(x, y, cx, cy, 52, 0.8), pR, pG, pB, 1.2, 0.55);
            applyGlowCurve(st, sdRing(x, y, cx, cy, 36, 0.8), sR, sG, sB, 1.2, 0.65);
            // Middle frosted glass lens
            applyGlassShape(st, sdCircle(x, y, cx, cy, 38), x, y, cx, cy, 38, pR, pG, pB, 0.34);
            // Precision crosshairs (subtle)
            const chH = Math.abs(y - cy) < 0.8 && Math.abs(x - cx) > 22 && Math.abs(x - cx) < 62 ? 0 : 99;
            const chV = Math.abs(x - cx) < 0.8 && Math.abs(y - cy) > 22 && Math.abs(y - cy) < 62 ? 0 : 99;
            if (chH === 0 || chV === 0) { st.r += 45; st.g += 95; st.b += 120; }
            // Sine wave passing through lens (smooth Gaussian fade, no hard clip)
            const env = Math.exp(-Math.pow((x - cx) / 78, 2));
            const waveY = cy + Math.sin((x - cx) * 0.075) * 22 * env;
            const waveDist = Math.abs(y - waveY) * 0.82;
            applyGlowCurve(st, waveDist, pR, pG, pB, 1.8 * env, 0.85 * env);
            // Central 3D glass jewel orb
            applyGlassShape(st, sdCircle(x, y, cx, cy, 17), x, y, cx, cy, 17, 0, 245, 255, 0.65);
        }
    },

    // 2. Sound Therapy Suite: Tri-Pillar Interlocking Glass Orbs (Notch Cyan, CR Amber/Coral, Binaural Violet)
    sound_therapy_suite: {
        primary: [0, 240, 255],
        secondary: [168, 85, 247],
        tertiary: [251, 146, 60],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            // Left Glass Orb (Notch Cyan)
            applyGlassShape(st, sdCircle(x, y, cx - 34, cy + 8, 42), x, y, cx - 34, cy + 8, 42, pR, pG, pB, 0.38);
            // Right Glass Orb (Binaural Violet)
            applyGlassShape(st, sdCircle(x, y, cx + 34, cy + 8, 42), x, y, cx + 34, cy + 8, 42, sR, sG, sB, 0.38);
            // Top Center Glass Orb (CR Gold/Coral)
            applyGlassShape(st, sdCircle(x, y, cx, cy - 22, 40), x, y, cx, cy - 22, 40, tR, tG, tB, 0.40);

            // Harmonic waveform ribbon weaving through all three (smooth Gaussian fade)
            const env = Math.exp(-Math.pow((x - cx) / 80, 2));
            const y1 = cy + 4 + Math.sin((x - cx) * 0.065) * 18 * env;
            const y2 = cy + 4 - Math.sin((x - cx) * 0.065) * 14 * env;
            applyGlowCurve(st, Math.abs(y - y1) * 0.85, pR, pG, pB, 1.5 * env, 0.75 * env);
            applyGlowCurve(st, Math.abs(y - y2) * 0.85, tR, tG, tB, 1.2 * env, 0.55 * env);
            // Center convergence glass jewel
            applyGlassShape(st, sdCircle(x, y, cx, cy, 16), x, y, cx, cy, 16, 255, 255, 255, 0.52);
        }
    },

    // 3. Instant Relief: Sculpted Emerald-Cyan Glass Capsule & Harmonic Pulse
    instant_relief: {
        primary: [16, 185, 129],
        secondary: [0, 240, 255],
        tertiary: [52, 211, 153],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB) {
            // Outer glass shield/squircle
            applyGlassShape(st, sdRoundedBox(x, y, cx, cy, 58, 58, 28), x, y, cx, cy, 58, pR, pG, pB, 0.32);
            // Inner tilted glass diamond/capsule
            const rx = (x - cx) * 0.866 - (y - cy) * 0.5;
            const ry = (x - cx) * 0.5 + (y - cy) * 0.866;
            applyGlassShape(st, sdRoundedBox(rx, ry, 0, 0, 38, 38, 18), x, y, cx, cy, 40, sR, sG, sB, 0.42);
            // Luminous calm pulse / lightning-wave
            const d1 = sdSegment(x, y, cx - 22, cy + 6, cx - 4, cy - 20);
            const d2 = sdSegment(x, y, cx - 4, cy - 20, cx + 6, cy + 2);
            const d3 = sdSegment(x, y, cx + 6, cy + 2, cx + 24, cy - 18);
            const dMin = Math.min(d1, d2, d3);
            applyGlowCurve(st, dMin, 0, 255, 220, 2.2, 0.9);
            // Floating glass droplets
            applyGlassShape(st, sdCircle(x, y, cx - 48, cy - 28, 9), x, y, cx - 48, cy - 28, 9, sR, sG, sB, 0.5);
            applyGlassShape(st, sdCircle(x, y, cx + 50, cy + 26, 7), x, y, cx + 50, cy + 26, 7, pR, pG, pB, 0.5);
        }
    },

    // 4. Deep Sleep Sanctuary: Frosted Sapphire Glass Crescent Moon & Layered Ocean Waves
    deep_sleep_sanctuary: {
        primary: [99, 102, 241],
        secondary: [0, 210, 255],
        tertiary: [251, 191, 36],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            // Back ambient glass circle
            applyGlassShape(st, sdCircle(x, y, cx, cy - 4, 62), x, y, cx, cy - 4, 62, pR, pG, pB, 0.25);
            // Crescent Moon SDF (circle minus offset circle)
            const cOuter = sdCircle(x, y, cx - 6, cy - 12, 38);
            const cCut = sdCircle(x, y, cx + 12, cy - 22, 32);
            const moonDist = Math.max(cOuter, -cCut);
            applyGlassShape(st, moonDist, x, y, cx - 10, cy - 12, 38, tR, tG, tB, 0.55);
            applyGlowCurve(st, Math.abs(moonDist), sR, sG, sB, 1.0, 0.45);

            // Translucent Glass Ocean Waves in foreground (smooth Gaussian fade)
            const env = Math.exp(-Math.pow((x - cx) / 70, 2));
            const w1 = cy + 28 + Math.sin((x - cx) * 0.055) * 7 * env;
            const w2 = cy + 42 + Math.cos((x - cx) * 0.05) * 6 * env;
            if (y > w1 && sdCircle(x, y, cx, cy - 4, 62) < 0) {
                applyGlassShape(st, Math.max(w1 - y, sdCircle(x, y, cx, cy - 4, 62)), x, y, cx, cy + 30, 50, sR, sG, sB, 0.42);
            }
            applyGlowCurve(st, Math.abs(y - w1), sR, sG, sB, 1.4 * env, 0.65 * env);
            applyGlowCurve(st, Math.abs(y - w2), pR, pG, pB, 1.2 * env, 0.50 * env);
            // Starlight glass sparkles
            applyGlowCurve(st, sdCircle(x, y, cx + 32, cy - 30, 2.0), 255, 240, 200, 1.5, 0.8);
            applyGlowCurve(st, sdCircle(x, y, cx - 44, cy - 24, 1.5), 180, 240, 255, 1.2, 0.7);
        }
    },

    // 5. Listening Check / Hearing Calibration: Frosted Glass Precision Decibel Arc & Shield
    listening_check: {
        primary: [0, 240, 255],
        secondary: [16, 185, 129],
        tertiary: [56, 189, 248],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB) {
            // Frosted glass circular meter base
            applyGlassShape(st, sdCircle(x, y, cx, cy + 4, 60), x, y, cx, cy + 4, 60, pR, pG, pB, 0.30);
            // Inner glass dial
            applyGlassShape(st, sdCircle(x, y, cx, cy + 4, 42), x, y, cx, cy + 4, 42, sR, sG, sB, 0.36);
            // Glowing calibrated gauge arc (top 240 degrees with smooth ends)
            const ang = Math.atan2(y - (cy + 4), x - cx);
            const arcFade = smoothstep(0.55, 0.15, Math.sin(ang));
            if (arcFade > 0.01) {
                const arcDist = sdRing(x, y, cx, cy + 4, 49, 1.2 * arcFade);
                applyGlowCurve(st, arcDist, pR, pG, pB, 1.6 * arcFade, 0.75 * arcFade);
            }
            // Precision indicator needle & center jewel
            const needle = sdSegment(x, y, cx, cy + 4, cx + 24, cy - 22);
            applyGlowCurve(st, needle, 16, 245, 180, 2.0, 0.85);
            applyGlassShape(st, sdCircle(x, y, cx, cy + 4, 12), x, y, cx, cy + 4, 12, 0, 240, 255, 0.65);
        }
    },

    // 6. Learn Resources / Acoustic Science: Translucent Glass Cochlea Spiral & Neural Nodes
    learn_resources: {
        primary: [56, 189, 248],
        secondary: [168, 85, 247],
        tertiary: [0, 240, 255],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB) {
            // Outer glass hexagon/octagon lens
            applyGlassShape(st, sdRoundedBox(x, y, cx, cy, 58, 58, 26), x, y, cx, cy, 58, sR, sG, sB, 0.28);
            applyGlassShape(st, sdCircle(x, y, cx, cy, 42), x, y, cx, cy, 42, pR, pG, pB, 0.35);

            // Logarithmic spiral / harmonic rings
            const dx = x - cx, dy = y - cy;
            const r = Math.hypot(dx, dy);
            const theta = Math.atan2(dy, dx);
            if (r < 52 && r > 4) {
                const spiral = Math.abs(((r * 0.22 + theta) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI);
                const sDist = spiral * (r * 0.16);
                applyGlowCurve(st, sDist, pR, pG, pB, 1.4, 0.68);
            }
            // 3 Glass neural nodes
            applyGlassShape(st, sdCircle(x, y, cx - 26, cy - 18, 9), x, y, cx - 26, cy - 18, 9, pR, pG, pB, 0.6);
            applyGlassShape(st, sdCircle(x, y, cx + 28, cy - 14, 9), x, y, cx + 28, cy - 14, 9, sR, sG, sB, 0.6);
            applyGlassShape(st, sdCircle(x, y, cx, cy + 28, 9), x, y, cx, cy + 28, 9, 0, 240, 255, 0.6);
        }
    },

    // 7. Gamma 40 Stimulation: Radiant Violet-Gold 40 Hz Glass Resonance Torus
    gamma_stimulation: {
        primary: [168, 85, 247],
        secondary: [251, 191, 36],
        tertiary: [0, 240, 255],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            // Outer violet glass aura disc
            applyGlassShape(st, sdCircle(x, y, cx, cy, 64), x, y, cx, cy, 64, pR, pG, pB, 0.30);
            // 40 Hz modulated wave ring (rippled glass ring)
            const ang = Math.atan2(y - cy, x - cx);
            const rippleR = 46 + Math.sin(ang * 12) * 3.5;
            const rippleDist = Math.abs(Math.hypot(x - cx, y - cy) - rippleR) - 1.2;
            applyGlowCurve(st, rippleDist, sR, sG, sB, 1.5, 0.78);

            // Inner frosted glass torus
            applyGlassShape(st, sdCircle(x, y, cx, cy, 34), x, y, cx, cy, 34, pR, pG, pB, 0.45);
            // Warm golden-white photonic core
            applyGlassShape(st, sdCircle(x, y, cx, cy, 16), x, y, cx, cy, 16, sR, sG, sB, 0.70);
            applyGlowCurve(st, sdCircle(x, y, cx, cy, 6), 255, 230, 150, 2.5, 0.9);
        }
    },

    // 8. Masking Noise: Three Layered Frosted Glass Acoustic Wave Ribbons
    masking_noise: {
        primary: [0, 240, 255],
        secondary: [59, 130, 246],
        tertiary: [168, 85, 247],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            applyGlassShape(st, sdCircle(x, y, cx, cy, 62), x, y, cx, cy, 62, sR, sG, sB, 0.25);
            const env = Math.exp(-Math.pow((x - cx) / 72, 2));
            const wTop = cy - 18 + Math.sin((x - cx) * 0.055 + 0.5) * 14 * env;
            const wMid = cy + 2 + Math.sin((x - cx) * 0.06 - 0.8) * 16 * env;
            const wBot = cy + 22 + Math.sin((x - cx) * 0.05 + 1.8) * 12 * env;

            // Glass ribbon bodies (refracted inside glass disc + smooth fade)
            const lensD = sdCircle(x, y, cx, cy, 56);
            applyGlassShape(st, Math.max(Math.abs(y - wTop) - 7, lensD), x, y, cx, wTop, 35, tR, tG, tB, 0.45);
            applyGlassShape(st, Math.max(Math.abs(y - wMid) - 8, lensD), x, y, cx, wMid, 40, pR, pG, pB, 0.52);
            applyGlassShape(st, Math.max(Math.abs(y - wBot) - 7, lensD), x, y, cx, wBot, 35, sR, sG, sB, 0.48);

            // Luminous wave crests
            applyGlowCurve(st, Math.abs(y - wTop), tR, tG, tB, 1.3 * env, 0.65 * env);
            applyGlowCurve(st, Math.abs(y - wMid), pR, pG, pB, 1.6 * env, 0.85 * env);
            applyGlowCurve(st, Math.abs(y - wBot), sR, sG, sB, 1.3 * env, 0.65 * env);
        }
    },

    // 9. Acoustic CR Neuromodulation: 4 Flanking Glass Orbs Desynchronizing Around a Quiet Notch Core
    acoustic_cr: {
        primary: [0, 240, 255],
        secondary: [139, 92, 246],
        tertiary: [16, 185, 129],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            // Outer glass matrix sphere
            applyGlassShape(st, sdCircle(x, y, cx, cy, 62), x, y, cx, cy, 62, sR, sG, sB, 0.26);
            // Orbit ring
            applyGlowCurve(st, sdRing(x, y, cx, cy, 38, 0.7), pR, pG, pB, 1.0, 0.50);

            // 4 Flanking CR Tone Glass Orbs at 45, 135, 225, 315 deg
            const pts = [
                [cx - 27, cy - 27, [0, 240, 255]],
                [cx + 27, cy - 27, [168, 85, 247]],
                [cx + 27, cy + 27, [16, 185, 129]],
                [cx - 27, cy + 27, [251, 191, 36]]
            ];
            for (const [ox, oy, col] of pts) {
                const seg = sdSegment(x, y, cx, cy, ox, oy);
                applyGlowCurve(st, seg, col[0], col[1], col[2], 1.0, 0.45);
                applyGlassShape(st, sdCircle(x, y, ox, oy, 14), x, y, ox, oy, 14, col[0], col[1], col[2], 0.60);
            }
            // Calm dark-glass notched center
            applyGlassShape(st, sdCircle(x, y, cx, cy, 13), x, y, cx, cy, 13, pR, pG, pB, 0.50);
        }
    },

    // 10. Binaural Beats: Dual Intersecting Stereo Glass Spheres (Left Cyan, Right Violet)
    binaural_beats: {
        primary: [0, 240, 255],
        secondary: [244, 63, 94],
        tertiary: [168, 85, 247],
        draw(st, x, y, cx, cy, pR, pG, pB, sR, sG, sB, tR, tG, tB) {
            // Left ear glass sphere
            applyGlassShape(st, sdCircle(x, y, cx - 24, cy, 44), x, y, cx - 24, cy, 44, pR, pG, pB, 0.40);
            // Right ear glass sphere
            applyGlassShape(st, sdCircle(x, y, cx + 24, cy, 44), x, y, cx + 24, cy, 44, tR, tG, tB, 0.40);
            // Intersection lens (vesica piscis)
            const vesica = Math.max(sdCircle(x, y, cx - 24, cy, 44), sdCircle(x, y, cx + 24, cy, 44));
            if (vesica < 4) {
                applyGlassShape(st, vesica, x, y, cx, cy, 30, 255, 220, 255, 0.45);
                applyGlowCurve(st, Math.abs(vesica), 0, 240, 255, 1.5, 0.75);
            }
            // Resonance rings inside intersection
            applyGlowCurve(st, sdRing(x, y, cx, cy, 12, 0.8), 255, 255, 255, 1.3, 0.75);
        }
    }
};

// Map remaining icon filenames to rich variations of the glass scenes
const ICON_MAP = {
    'pitch_matching.png': SCENES.pitch_matching,
    'frequency_discovery.png': SCENES.pitch_matching,
    'tinnitus_profile.png': { ...SCENES.pitch_matching, primary: [56, 189, 248], secondary: [16, 185, 129] },
    'sound_therapy_suite.png': SCENES.sound_therapy_suite,
    'instant_relief.png': SCENES.instant_relief,
    'focus_flow.png': { ...SCENES.instant_relief, primary: [0, 240, 255], secondary: [59, 130, 246] },
    'deep_focus.png': { ...SCENES.instant_relief, primary: [56, 189, 248], secondary: [99, 102, 241] },
    'calm_restoration.png': { ...SCENES.masking_noise, primary: [16, 185, 129], secondary: [0, 210, 255], tertiary: [52, 211, 153] },
    'mindfulness_mode.png': { ...SCENES.binaural_beats, primary: [16, 185, 129], secondary: [56, 189, 248], tertiary: [139, 92, 246] },
    'deep_sleep_sanctuary.png': SCENES.deep_sleep_sanctuary,
    'sleep_journey.png': { ...SCENES.deep_sleep_sanctuary, primary: [139, 92, 246], secondary: [56, 189, 248], tertiary: [244, 114, 182] },
    'dream_enhancement.png': { ...SCENES.deep_sleep_sanctuary, primary: [168, 85, 247], secondary: [99, 102, 241], tertiary: [0, 240, 255] },
    'night_relief.png': { ...SCENES.deep_sleep_sanctuary, primary: [30, 64, 175], secondary: [0, 240, 255], tertiary: [16, 185, 129] },
    'listening_check.png': SCENES.listening_check,
    'severity_assessment.png': { ...SCENES.listening_check, primary: [168, 85, 247], secondary: [0, 240, 255] },
    'progress_tracking.png': { ...SCENES.listening_check, primary: [16, 185, 129], secondary: [56, 189, 248] },
    'improvement_insights.png': { ...SCENES.listening_check, primary: [251, 191, 36], secondary: [0, 240, 255] },
    'learn_resources.png': SCENES.learn_resources,
    'gamma_stimulation.png': SCENES.gamma_stimulation,
    'masking_noise.png': SCENES.masking_noise,
    'pink_noise.png': { ...SCENES.masking_noise, primary: [244, 114, 182], secondary: [168, 85, 247], tertiary: [0, 240, 255] },
    'brown_noise.png': { ...SCENES.masking_noise, primary: [245, 158, 11], secondary: [217, 119, 6], tertiary: [56, 189, 248] },
    'white_noise.png': { ...SCENES.masking_noise, primary: [226, 232, 240], secondary: [56, 189, 248], tertiary: [148, 163, 184] },
    'ocean_waves.png': { ...SCENES.masking_noise, primary: [0, 210, 255], secondary: [14, 165, 233], tertiary: [16, 185, 129] },
    'rainfall.png': { ...SCENES.masking_noise, primary: [56, 189, 248], secondary: [99, 102, 241], tertiary: [16, 185, 129] },
    'nature_soundscapes.png': { ...SCENES.masking_noise, primary: [16, 185, 129], secondary: [52, 211, 153], tertiary: [0, 240, 255] },
    'acoustic_cr.png': SCENES.acoustic_cr,
    'binaural_beats.png': SCENES.binaural_beats,
    'theta_state.png': { ...SCENES.binaural_beats, primary: [139, 92, 246], secondary: [0, 240, 255], tertiary: [99, 102, 241] },
    'alpha_relaxation.png': { ...SCENES.binaural_beats, primary: [16, 185, 129], secondary: [0, 240, 255], tertiary: [56, 189, 248] },
    'privacy_security.png': SCENES.listening_check,
    'profile.png': SCENES.pitch_matching,
    'reminders.png': SCENES.instant_relief,
    'settings.png': SCENES.sound_therapy_suite,
    'simple_mode.png': SCENES.instant_relief,
    'support.png': SCENES.learn_resources
};

const targetDirs = [
    path.join(__dirname, '..', 'assets', 'icons'),
    path.join(__dirname, '..', 'www', 'assets', 'icons'),
    path.join(__dirname, '..', 'ios', 'App', 'App', 'public', 'assets', 'icons')
];

let count = 0;
for (const [filename, scene] of Object.entries(ICON_MAP)) {
    const pngBuffer = renderIcon(scene);
    for (const dir of targetDirs) {
        if (fs.existsSync(dir)) {
            fs.writeFileSync(path.join(dir, filename), pngBuffer);
        }
    }
    count++;
}
console.log(`Generated ${count} high-DPI 3D Frosted Glass icons across Root, WWW, and iOS!`);
