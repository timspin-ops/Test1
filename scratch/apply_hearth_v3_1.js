const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// ----------------------------------------------------
// 1. Build new js/hearth-button.js
// ----------------------------------------------------
const hearthJsPath = path.join(ROOT, 'js/hearth-button.js');
let currentHearthJs = fs.readFileSync(hearthJsPath, 'utf8');

const RAIN_SVG = `
<!-- ============ 4 · LIVING RAIN ============ -->
<svg class="scene scene--rain" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#040b15"/>
  <stop offset=".4" stop-color="#091b2e"/>
  <stop offset=".75" stop-color="#113047"/>
  <stop offset="1" stop-color="#06121f"/>
 </linearGradient>
 <radialGradient id="rMoon" cx="68%" cy="28%" r="65%">
  <stop offset="0" stop-color="#8ce4ff" stop-opacity=".42"/>
  <stop offset=".4" stop-color="#2c6d8c" stop-opacity=".18"/>
  <stop offset="1" stop-color="#091b2e" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="rMistGrad" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#8ae0ff" stop-opacity="0"/>
  <stop offset=".5" stop-color="#8ae0ff" stop-opacity=".22"/>
  <stop offset="1" stop-color="#8ae0ff" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="rPuddle" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0e2a3c"/>
  <stop offset=".35" stop-color="#071824"/>
  <stop offset="1" stop-color="#020910"/>
 </linearGradient>
 <linearGradient id="rDrop" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#eaf8ff" stop-opacity="0"/>
  <stop offset=".6" stop-color="#c0eaff" stop-opacity=".6"/>
  <stop offset="1" stop-color="#ffffff" stop-opacity=".95"/>
 </linearGradient>
 <linearGradient id="rDropBack" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#70bada" stop-opacity="0"/>
  <stop offset="1" stop-color="#a8e4fc" stop-opacity=".45"/>
 </linearGradient>
 <radialGradient id="rGlint">
  <stop offset="0" stop-color="#ffffff"/>
  <stop offset=".4" stop-color="#a0e0ff" stop-opacity=".8"/>
  <stop offset="1" stop-color="#a0e0ff" stop-opacity="0"/>
 </radialGradient>
</defs>
 <rect width="220" height="220" fill="url(#rSky)"/>
 <circle class="sun" cx="150" cy="62" r="75" fill="url(#rMoon)"/>
 
 <!-- Atmospheric misty cloud layers -->
 <rect class="mist" x="-60" y="75" width="340" height="48" fill="url(#rMistGrad)"/>
 <rect class="mist m2" x="-60" y="110" width="340" height="40" fill="url(#rMistGrad)" opacity=".65"/>

 <!-- Background subtle drizzle (layer 1 - fine, angled ~12deg) -->
 <g stroke="url(#rDropBack)" stroke-width="0.85" stroke-linecap="round" opacity=".7">
  <line class="rain-streak r-d1" x1="25" y1="-20" x2="19" y2="20"/>
  <line class="rain-streak r-d2" x1="55" y1="-20" x2="49" y2="20"/>
  <line class="rain-streak r-d3" x1="85" y1="-20" x2="79" y2="20"/>
  <line class="rain-streak r-d4" x1="115" y1="-20" x2="109" y2="20"/>
  <line class="rain-streak r-d5" x1="145" y1="-20" x2="139" y2="20"/>
  <line class="rain-streak r-d6" x1="175" y1="-20" x2="169" y2="20"/>
  <line class="rain-streak r-d7" x1="205" y1="-20" x2="199" y2="20"/>
  
  <line class="rain-streak r-d3" x1="40" y1="35" x2="34" y2="75"/>
  <line class="rain-streak r-d5" x1="70" y1="35" x2="64" y2="75"/>
  <line class="rain-streak r-d1" x1="100" y1="35" x2="94" y2="75"/>
  <line class="rain-streak r-d7" x1="130" y1="35" x2="124" y2="75"/>
  <line class="rain-streak r-d2" x1="160" y1="35" x2="154" y2="75"/>
  <line class="rain-streak r-d4" x1="190" y1="35" x2="184" y2="75"/>

  <line class="rain-streak r-d6" x1="30" y1="95" x2="24" y2="135"/>
  <line class="rain-streak r-d2" x1="60" y1="95" x2="54" y2="135"/>
  <line class="rain-streak r-d4" x1="90" y1="95" x2="84" y2="135"/>
  <line class="rain-streak r-d7" x1="120" y1="95" x2="114" y2="135"/>
  <line class="rain-streak r-d1" x1="150" y1="95" x2="144" y2="135"/>
  <line class="rain-streak r-d5" x1="180" y1="95" x2="174" y2="135"/>
 </g>

 <!-- Foreground luminous rain needles (layer 2 - fast, bright streaks cutting through) -->
 <g stroke="url(#rDrop)" stroke-width="1.35" stroke-linecap="round">
  <line class="rain-streak-fg r-f1" x1="36" y1="-30" x2="29" y2="28"/>
  <line class="rain-streak-fg r-f2" x1="78" y1="-30" x2="71" y2="28"/>
  <line class="rain-streak-fg r-f3" x1="112" y1="-30" x2="105" y2="28"/>
  <line class="rain-streak-fg r-f4" x1="156" y1="-30" x2="149" y2="28"/>
  <line class="rain-streak-fg r-f5" x1="194" y1="-30" x2="187" y2="28"/>
  <line class="rain-streak-fg r-f6" x1="48" y1="60" x2="41" y2="118"/>
  <line class="rain-streak-fg r-f7" x1="94" y1="60" x2="87" y2="118"/>
  <line class="rain-streak-fg r-f1" x1="138" y1="60" x2="131" y2="118"/>
  <line class="rain-streak-fg r-f3" x1="178" y1="60" x2="171" y2="118"/>
  <line class="rain-streak-fg r-f5" x1="68" y1="120" x2="61" y2="178"/>
  <line class="rain-streak-fg r-f2" x1="122" y1="120" x2="115" y2="178"/>
  <line class="rain-streak-fg r-f4" x1="164" y1="120" x2="157" y2="178"/>
 </g>

 <!-- Reflective dark water puddle base -->
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162 V230 H-10 Z" fill="url(#rPuddle)"/>
 <path d="M-10,166 C35,160 85,170 135,162 S195,165 230,162" fill="none" stroke="#5bb0d6" stroke-width="0.9" opacity=".55"/>

 <!-- Concentric water ripples expanding on puddle surface -->
 <g fill="none" stroke="#84dbfa">
  <ellipse class="r-rip r-rip-1" cx="64" cy="180" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-2" cx="132" cy="174" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-3" cx="174" cy="190" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-4" cx="96" cy="200" rx="1" ry="0.4"/>
  <ellipse class="r-rip r-rip-5" cx="152" cy="204" rx="1" ry="0.4"/>
 </g>

 <!-- Droplet splash motes bouncing off the water -->
 <g fill="#e0f6ff">
  <circle class="r-splash r-sp1" cx="64" cy="179" r="1.1"/>
  <circle class="r-splash r-sp2" cx="132" cy="173" r="1.0"/>
  <circle class="r-splash r-sp3" cx="174" cy="189" r="1.2"/>
  <circle class="r-splash r-sp4" cx="96" cy="199" r="0.9"/>
 </g>

 <!-- Condensation / droplets resting on glass lens face with soft glints -->
 <g fill="url(#rGlint)">
  <circle class="r-bead" style="--d:0s" cx="44" cy="88" r="2.2"/>
  <circle class="r-bead" style="--d:-1.8s" cx="172" cy="74" r="1.8"/>
  <circle class="r-bead" style="--d:-3.2s" cx="82" cy="142" r="2.5"/>
  <circle class="r-bead" style="--d:-0.9s" cx="156" cy="136" r="1.7"/>
  <circle class="r-bead" style="--d:-2.4s" cx="120" cy="52" r="2.0"/>
 </g>
</svg>
`.trim();

// Insert RAIN_SVG right before `\n\`.trim();`
const endSvgMarker = '   <circle class="sg" style="--d:-3s" cx="60" cy="186" r=".7"/><circle class="sg" style="--d:-4s" cx="176" cy="160" r=".8"/><circle class="sg" style="--d:-2.5s" cx="82" cy="34" r=".6"/></g>\n</svg>';
if (!currentHearthJs.includes(endSvgMarker)) {
    throw new Error('Could not find endSvgMarker in hearth-button.js');
}

currentHearthJs = currentHearthJs.replace(endSvgMarker, endSvgMarker + '\n\n' + RAIN_SVG);

// Update mapAtmoToScene
const oldMapAtmo = `        mapAtmoToScene(atmo) {
            if (atmo === 'surf' || atmo === 'ocean' || atmo === 'sleep') return 'surf';
            if (atmo === 'focus' || atmo === 'mix') return 'aurora';
            return 'forest';
        }`;

const newMapAtmo = `        mapAtmoToScene(atmo) {
            if (atmo === 'rain') return 'rain';
            if (atmo === 'surf' || atmo === 'ocean' || atmo === 'sleep') return 'surf';
            if (atmo === 'focus' || atmo === 'mix') return 'aurora';
            return 'forest';
        }`;

currentHearthJs = currentHearthJs.replace(oldMapAtmo, newMapAtmo);

// Update bindEvents to include pointerdown resonance wave trigger
const oldBindEvents = `        bindEvents() {
            document.addEventListener('visibilitychange', () => {
                this.setScene(this.currentScene);
            });
        }`;

const newBindEvents = `        bindEvents() {
            document.addEventListener('visibilitychange', () => {
                this.setScene(this.currentScene);
            });

            // Instant resonant wave on tap/click with zero latency
            let lastTrigger = 0;
            const handleTrigger = () => {
                const now = Date.now();
                if (now - lastTrigger < 250) return;
                lastTrigger = now;
                this.triggerResonance();
            };
            this.btn.addEventListener('pointerdown', handleTrigger, { passive: true });
        }

        triggerResonance() {
            const container = this.btn.closest('.hearth-container') || this.btn.parentElement;
            if (!container) return;

            // Tactile elastic button bounce
            this.btn.classList.remove('hb-pulsing');
            void this.btn.offsetWidth; // force reflow
            this.btn.classList.add('hb-pulsing');

            // Emit resonant wave 1 (primary)
            const w1 = document.createElement('div');
            w1.className = 'hearth-resonance-ring';
            container.appendChild(w1);
            w1.addEventListener('animationend', () => w1.remove(), { once: true });

            // Emit harmonic echo wave 2 (lagged)
            setTimeout(() => {
                if (!container.isConnected) return;
                const w2 = document.createElement('div');
                w2.className = 'hearth-resonance-ring hearth-resonance-ring--echo';
                container.appendChild(w2);
                w2.addEventListener('animationend', () => w2.remove(), { once: true });
            }, 120);
        }`;

currentHearthJs = currentHearthJs.replace(oldBindEvents, newBindEvents);

fs.writeFileSync(hearthJsPath, currentHearthJs, 'utf8');
console.log('Updated js/hearth-button.js successfully');

// ----------------------------------------------------
// 2. Build new style.css
// ----------------------------------------------------
const styleCssPath = path.join(ROOT, 'style.css');
let currentStyleCss = fs.readFileSync(styleCssPath, 'utf8');

// Replace lines around 11771-11772
currentStyleCss = currentStyleCss.replace(
    /\.hearth-circle-btn\s*\{\s*position:\s*relative;\s*width:\s*220px;\s*height:\s*220px;/,
    '.hearth-circle-btn {\n    position: relative;\n    width: 184px;\n    height: 184px;'
);

// Ensure .hearth-container is position: relative
currentStyleCss = currentStyleCss.replace(
    /\.hearth-container\s*\{\s*display:\s*flex;\s*justify-content:\s*center;\s*align-items:\s*center;\s*margin:\s*20px 0 32px 0;\s*\}/,
    '.hearth-container {\n    position: relative;\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    margin: 20px 0 32px 0;\n}'
);

// Now replace lines 15750 to end
const sectionMarker = '/* ==========================================================================\n   HEARTH LIVING ARTWORK v3.0';
const sectionIdx = currentStyleCss.indexOf('HEARTH LIVING ARTWORK');
if (sectionIdx === -1) {
    throw new Error('Could not find HEARTH LIVING ARTWORK in style.css');
}
const cutPoint = currentStyleCss.lastIndexOf('/* ==========================================================================', sectionIdx);

const NEW_HEARTH_CSS = `/* ==========================================================================
   HEARTH LIVING ARTWORK v3.1 (Apple Design Award Lens Edition)
   Convex optical lens, masked peripheral edge blur, 4 live biomes (Forest, Surf, Focus, Rain),
   tactile spring bounce, and dual outward resonant soundwaves.
   ========================================================================== */

.hearth-circle-btn {
    position: relative;
    width: 184px !important;
    height: 184px !important;
    border-radius: 50%;
    overflow: hidden;
    isolation: isolate;
    transform: translateZ(0);
    border: none !important;
    background: #060d16 !important;
    /* Machined optical lens housing & caustics */
    box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.14),
                0 0 0 3.5px rgba(10, 20, 32, 0.95),
                0 0 0 5px rgba(255, 255, 255, 0.08),
                0 12px 36px rgba(0, 0, 0, 0.8),
                0 0 50px rgba(0, 240, 255, 0.12) !important;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.25s cubic-bezier(0.18, 0.89, 0.32, 1.28), box-shadow 0.6s ease;
}

.hearth-circle-btn.playing {
    box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.24),
                0 0 0 3.5px rgba(10, 20, 32, 0.95),
                0 0 0 5px rgba(40, 220, 170, 0.3),
                0 12px 36px rgba(0, 0, 0, 0.8),
                0 0 70px rgba(40, 220, 170, 0.4) !important;
    animation: hearthPlayingBreath 6s ease-in-out infinite !important;
}

@keyframes hearthPlayingBreath {
    0%, 100% {
        transform: scale(1) translateZ(0);
    }
    50% {
        transform: scale(1.025) translateZ(0);
    }
}

.hearth-circle-btn:active {
    transform: scale(0.94) translateZ(0);
    transition: transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Tactile elastic button bounce on click */
.hearth-circle-btn.hb-pulsing {
    animation: hbButtonBounce 0.55s cubic-bezier(0.18, 0.89, 0.32, 1.28) !important;
}
@keyframes hbButtonBounce {
    0%   { transform: scale(0.93) translateZ(0); }
    40%  { transform: scale(1.04) translateZ(0); }
    70%  { transform: scale(0.98) translateZ(0); }
    100% { transform: scale(1) translateZ(0); }
}

/* Outward resonant wave emitted on tap */
.hearth-resonance-ring {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 184px;
    height: 184px;
    margin-top: -92px;
    margin-left: -92px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
    border: 2px solid rgba(80, 230, 220, 0.8);
    box-shadow: 0 0 20px rgba(50, 220, 200, 0.55), inset 0 0 12px rgba(50, 220, 200, 0.35);
    animation: hearthResonanceExpand 1.15s cubic-bezier(0.1, 0.85, 0.25, 1) forwards;
}
.hearth-resonance-ring--echo {
    border-width: 1.5px;
    border-color: rgba(120, 200, 255, 0.65);
    box-shadow: 0 0 25px rgba(80, 180, 255, 0.4);
    animation-duration: 1.35s;
}
@keyframes hearthResonanceExpand {
    0% {
        transform: scale(0.95) translateZ(0);
        opacity: 0.95;
    }
    35% {
        opacity: 0.75;
    }
    100% {
        transform: scale(1.75) translateZ(0);
        opacity: 0;
        border-width: 0.5px;
    }
}

.hearth-circle-btn .hearth-ring-pulse {
    display: none !important;
}
.hearth-circle-btn .hearth-action-icon,
.hearth-circle-btn .hearth-label,
.hearth-circle-btn .hearth-sublabel {
    position: relative;
    z-index: 6;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
    pointer-events: none;
}

.hb-atmos {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
}
.hb-atmos .scene {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    visibility: hidden;
    transition: opacity .9s ease, visibility 0s .9s;
}
.hb-atmos[data-scene=forest] .scene--forest,
.hb-atmos[data-scene=surf]   .scene--surf,
.hb-atmos[data-scene=aurora] .scene--aurora,
.hb-atmos[data-scene=rain]   .scene--rain {
    opacity: 1;
    visibility: visible;
    transition: opacity .9s ease;
}

/* Paused unless active = 0 battery drain from hidden scenes */
.hb-atmos .scene * { animation-play-state: paused; }
.hb-atmos[data-scene=forest] .scene--forest *,
.hb-atmos[data-scene=surf]   .scene--surf *,
.hb-atmos[data-scene=aurora] .scene--aurora *,
.hb-atmos[data-scene=rain]   .scene--rain * { animation-play-state: running; }

/* Convex Optical Lens Glass & Specular highlights */
.hb-glass {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    pointer-events: none;
    z-index: 3;
    background: 
        /* Top-left optical lens specular crescent */
        radial-gradient(115% 75% at 28% 12%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 30%, transparent 58%),
        /* Bottom-right counter-bounce caustic */
        radial-gradient(90% 55% at 74% 88%, rgba(90, 220, 255, 0.14) 0%, transparent 48%),
        /* Center text legibility scrim */
        radial-gradient(circle at 50% 50%, rgba(2, 8, 14, 0.45) 0%, rgba(2, 8, 14, 0) 52%),
        /* Peripheral lens edge shadow / spherical vignette */
        radial-gradient(circle, transparent 55%, rgba(2, 8, 14, 0.25) 75%, rgba(0, 4, 10, 0.75) 94%, rgba(0, 4, 10, 0.95) 100%);
    box-shadow: 
        inset 0 0 0 1.5px rgba(255, 255, 255, 0.22),
        inset 0 0 16px 3px rgba(0, 0, 0, 0.65),
        inset 0 -10px 22px rgba(0, 0, 0, 0.5);
}

/* Optical lens edge blur on WebKit (softens outer perimeter while keeping center crisp) */
.hb-glass::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
    -webkit-mask: radial-gradient(circle, transparent 65%, black 92%);
    mask: radial-gradient(circle, transparent 65%, black 92%);
    pointer-events: none;
}

.hb-atmos svg * { transform-box: view-box; }
.sway {
    transform-origin: 0 0;
    animation: sway 7s ease-in-out infinite alternate;
    will-change: transform;
}
.sway.s2 { animation-duration: 9s; animation-delay: -3s; }
.sway.s3 { animation-duration: 8s; animation-delay: -5s; }
.sway.s4 { animation-duration: 10s; animation-delay: -1s; }
@keyframes sway {
    from { transform: skewX(-2.2deg) rotate(.3deg); }
    to   { transform: skewX(2.8deg) rotate(-.4deg); }
}

/* Branch tiers: upper tiers whip more, lagged phase = travelling flex up the trunk */
.tier {
    transform-origin: 0 var(--y);
    animation: flutter 3.6s ease-in-out infinite;
    animation-delay: calc(var(--i) * -.45s);
}
@keyframes flutter {
    0%   { transform: rotate(-2.6deg); }
    35%  { transform: rotate(3.2deg) scaleX(1.03); }
    70%  { transform: rotate(.4deg) scaleX(.98); }
    100% { transform: rotate(-2.6deg); }
}

.beams {
    transform-origin: 30px -10px;
    animation: beams 11s ease-in-out infinite alternate;
    mix-blend-mode: screen;
}
@keyframes beams {
    from { transform: rotate(-3deg); opacity: .55; }
    to   { transform: rotate(3deg); opacity: 1; }
}

.mist {
    animation: mist 20s ease-in-out infinite alternate;
    will-change: transform;
}
.mist.m2 { animation-duration: 26s; animation-direction: alternate-reverse; }
@keyframes mist {
    from { transform: translate3d(-34px, 0, 0); }
    to   { transform: translate3d(34px, -2px, 0); }
}

.mote {
    animation: mote 9s ease-in-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes mote {
    0%   { opacity: 0; transform: translate3d(0, 6px, 0); }
    30%, 70% { opacity: .85; }
    100% { opacity: 0; transform: translate3d(8px, -26px, 0); }
}

.spk {
    animation: spk 9s ease-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes spk {
    0%, 58% { opacity: 0; transform: translate3d(0, 0, 0); }
    64%     { opacity: .9; }
    90%     { opacity: 0; transform: translate3d(var(--x), var(--y), 0); }
    100%    { opacity: 0; }
}

.sg {
    animation: sg 5s ease-in-out infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes sg {
    0%, 100% { opacity: 0; }
    50%      { opacity: .75; }
}

.sun {
    animation: sun 9s ease-in-out infinite;
    mix-blend-mode: screen;
}
@keyframes sun {
    0%, 100% { opacity: .7; }
    60%      { opacity: 1; }
}
.screen { mix-blend-mode: screen; }

/* Focus */
.spin {
    transform-origin: 110px 110px;
    animation: spin 90s linear infinite;
    will-change: transform;
}
.spin.r { animation-duration: 140s; animation-direction: reverse; }
@keyframes spin { to { transform: rotate(360deg); } }

.arm {
    stroke-dasharray: 26 74;
    animation: flow 7s linear infinite;
    animation-delay: var(--d);
}
@keyframes flow { to { stroke-dashoffset: -100; } }

.conv {
    transform-origin: 110px 110px;
    animation: conv 9s cubic-bezier(.4, 0, .8, .6) infinite;
    animation-delay: var(--d);
    opacity: 0;
}
@keyframes conv {
    0%   { transform: scale(1.6); opacity: 0; }
    30%  { opacity: .75; }
    100% { transform: scale(.3); opacity: 0; }
}

.core {
    transform-origin: 110px 110px;
    animation: breathe 6s ease-in-out infinite;
}
@keyframes breathe {
    0%, 100% { transform: scale(.9); opacity: .8; }
    50%      { transform: scale(1.1); opacity: 1; }
}

.bloom {
    animation: bloom 16s ease-in-out infinite alternate;
    mix-blend-mode: screen;
}
.bloom.b2 { animation-delay: -8s; animation-direction: alternate-reverse; }
@keyframes bloom {
    from { transform: translate3d(-12px, 6px, 0); }
    to   { transform: translate3d(14px, -8px, 0); }
}

/* ============ RAIN SCENE STYLES ============ */
.rain-streak {
    animation: rainStreakFall 0.9s linear infinite;
}
.rain-streak.r-d1 { animation-delay: 0s; }
.rain-streak.r-d2 { animation-delay: -0.15s; }
.rain-streak.r-d3 { animation-delay: -0.3s; }
.rain-streak.r-d4 { animation-delay: -0.45s; }
.rain-streak.r-d5 { animation-delay: -0.6s; }
.rain-streak.r-d6 { animation-delay: -0.75s; }
.rain-streak.r-d7 { animation-delay: -0.85s; }

@keyframes rainStreakFall {
    0% {
        transform: translate3d(0, -60px, 0);
        opacity: 0;
    }
    15% {
        opacity: 0.75;
    }
    85% {
        opacity: 0.75;
    }
    100% {
        transform: translate3d(-18px, 120px, 0);
        opacity: 0;
    }
}

.rain-streak-fg {
    animation: rainFgFall 0.65s linear infinite;
}
.rain-streak-fg.r-f1 { animation-delay: 0s; }
.rain-streak-fg.r-f2 { animation-delay: -0.11s; }
.rain-streak-fg.r-f3 { animation-delay: -0.22s; }
.rain-streak-fg.r-f4 { animation-delay: -0.33s; }
.rain-streak-fg.r-f5 { animation-delay: -0.44s; }
.rain-streak-fg.r-f6 { animation-delay: -0.55s; }
.rain-streak-fg.r-f7 { animation-delay: -0.05s; }

@keyframes rainFgFall {
    0% {
        transform: translate3d(0, -70px, 0);
        opacity: 0;
    }
    10% {
        opacity: 0.95;
    }
    90% {
        opacity: 0.95;
    }
    100% {
        transform: translate3d(-24px, 150px, 0);
        opacity: 0;
    }
}

/* Water ripples on the puddle */
.r-rip {
    transform-origin: center;
    animation: rainRipple 2.2s cubic-bezier(0.1, 0.75, 0.35, 1) infinite;
}
.r-rip-1 { animation-delay: 0s; }
.r-rip-2 { animation-delay: -0.45s; }
.r-rip-3 { animation-delay: -0.9s; }
.r-rip-4 { animation-delay: -1.35s; }
.r-rip-5 { animation-delay: -1.8s; }

@keyframes rainRipple {
    0% {
        transform: scale(0.1);
        opacity: 0.9;
        stroke-width: 1.4;
    }
    45% {
        opacity: 0.55;
    }
    100% {
        transform: scale(22, 10);
        opacity: 0;
        stroke-width: 0.2;
    }
}

/* Droplet splashes */
.r-splash {
    animation: rainSplashBounce 2.2s cubic-bezier(0.2, 0.8, 0.3, 1) infinite;
}
.r-sp1 { animation-delay: 0s; }
.r-sp2 { animation-delay: -0.45s; }
.r-sp3 { animation-delay: -0.9s; }
.r-sp4 { animation-delay: -1.35s; }

@keyframes rainSplashBounce {
    0% {
        transform: translate3d(0, 0, 0) scale(0.4);
        opacity: 0;
    }
    6% {
        transform: translate3d(-1px, -8px, 0) scale(1);
        opacity: 0.9;
    }
    16% {
        transform: translate3d(-2px, 0, 0) scale(0.5);
        opacity: 0;
    }
    100% {
        transform: translate3d(-2px, 0, 0) scale(0);
        opacity: 0;
    }
}

/* Glass lens condensation beads glint */
.r-bead {
    animation: beadBreathe 4.5s ease-in-out infinite;
    animation-delay: var(--d);
}
@keyframes beadBreathe {
    0%, 100% { opacity: 0.45; transform: scale(0.92); }
    50%      { opacity: 0.9;  transform: scale(1.08); }
}

@media (prefers-reduced-motion: reduce) {
    .hb-atmos * { animation: none !important; }
}
`;

currentStyleCss = currentStyleCss.substring(0, cutPoint) + NEW_HEARTH_CSS;
fs.writeFileSync(styleCssPath, currentStyleCss, 'utf8');
console.log('Updated style.css successfully');
