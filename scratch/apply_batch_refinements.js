const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// ==========================================================================
// 1. UPDATE js/hearth-button.js (Rolling Ocean Swell + Smart Scene Mapping)
// ==========================================================================
const SWELL_SURF_SVG = `<!-- ============ 2 · ROLLING OCEAN SWELL ============ -->
<svg class="scene scene--surf" viewBox="0 0 220 220" aria-hidden="true"><defs>
 <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#050e20"/>
  <stop offset=".42" stop-color="#143e5c"/>
  <stop offset=".68" stop-color="#2a738c"/>
  <stop offset="1" stop-color="#72b5ad"/>
 </linearGradient>
 <radialGradient id="sSun" cx="62%" cy="38%" r="65%">
  <stop offset="0" stop-color="#ffe4b8" stop-opacity=".9"/>
  <stop offset=".3" stop-color="#f8ba76" stop-opacity=".4"/>
  <stop offset="1" stop-color="#2a738c" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="sSeaDeep" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1b5a74"/>
  <stop offset="1" stop-color="#062238"/>
 </linearGradient>
 <linearGradient id="sSwellMid" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#3ed2b8"/>
  <stop offset=".25" stop-color="#158da2"/>
  <stop offset=".7" stop-color="#0b4868"/>
  <stop offset="1" stop-color="#031a2c"/>
 </linearGradient>
 <linearGradient id="sSwellFg" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#6df5d4"/>
  <stop offset=".18" stop-color="#1dbcc0"/>
  <stop offset=".55" stop-color="#0a6288"/>
  <stop offset="1" stop-color="#021528"/>
 </linearGradient>
 <radialGradient id="sWashGlow">
  <stop offset="0" stop-color="#e2fffa" stop-opacity=".8"/>
  <stop offset=".45" stop-color="#62ecd2" stop-opacity=".3"/>
  <stop offset="1" stop-color="#62ecd2" stop-opacity="0"/>
 </radialGradient>
</defs>
 <rect width="220" height="220" fill="url(#sSky)"/>
 <circle class="sun" cx="136" cy="98" r="65" fill="url(#sSun)"/>
 <rect y="112" width="220" height="110" fill="url(#sSeaDeep)"/>

 <!-- Distant rolling wave horizon -->
 <path fill="#164d66" opacity=".85">
  <animate attributeName="d" dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,122 C35,116 80,126 130,118 S195,122 230,117 L230,230 -10,230 Z;
           M-10,118 C35,124 80,116 130,122 S195,116 230,120 L230,230 -10,230 Z;
           M-10,122 C35,116 80,126 130,118 S195,122 230,117 L230,230 -10,230 Z"/>
 </path>

 <!-- Mid-ground ocean swell (wide, gentle sinusoidal roll across full width) -->
 <path fill="url(#sSwellMid)" opacity=".95">
  <animate attributeName="d" dur="9.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,146 C40,138 90,152 140,140 S205,145 230,139 L230,230 -10,230 Z;
           M-10,140 C40,150 90,138 140,148 S205,138 230,144 L230,230 -10,230 Z;
           M-10,146 C40,138 90,152 140,140 S205,145 230,139 L230,230 -10,230 Z"/>
 </path>
 <path fill="none" stroke="#9ff7e4" stroke-width="1.2" stroke-opacity=".65">
  <animate attributeName="d" dur="9.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
   values="M-10,146 C40,138 90,152 140,140 S205,145 230,139;
           M-10,140 C40,150 90,138 140,148 S205,138 230,144;
           M-10,146 C40,138 90,152 140,140 S205,145 230,139"/>
 </path>

 <!-- Foreground grand swell: wide majestic rising and breathing tidal swell -->
 <path fill="url(#sSwellFg)">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165 L230,230 -10,230 Z;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170 L230,230 -10,230 Z;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165 L230,230 -10,230 Z"/>
 </path>

 <!-- Luminous crest foam edge along the foreground swell -->
 <path fill="none" stroke="#e6fffa" stroke-width="2" stroke-linecap="round" stroke-opacity=".85">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165"/>
 </path>
 <path fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round">
  <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"
   values="M-10,174 C35,160 85,178 140,162 S200,172 230,165;
           M-10,164 C35,176 85,162 140,174 S200,162 230,170;
           M-10,174 C35,160 85,178 140,162 S200,172 230,165"/>
 </path>

 <!-- Soft ambient swell foam wash glow -->
 <ellipse cx="110" cy="188" rx="80" ry="12" fill="url(#sWashGlow)">
  <animate attributeName="opacity" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1" values=".25;.85;.25"/>
 </ellipse>

 <!-- Shimmering surface sea glimmers -->
 <g fill="url(#sGl)">
  <rect class="sg" style="--d:0s" x="25" y="160" width="30" height=".9"/>
  <rect class="sg" style="--d:-1.5s" x="90" y="152" width="36" height=".9"/>
  <rect class="sg" style="--d:-3s" x="160" y="158" width="32" height=".9"/>
  <rect class="sg" style="--d:-2.2s" x="50" y="186" width="38" height=".8"/>
  <rect class="sg" style="--d:-0.8s" x="135" y="192" width="42" height=".8"/>
  <rect class="sg" style="--d:-3.6s" x="15" y="202" width="28" height=".7"/>
  <rect class="sg" style="--d:-1.8s" x="175" y="198" width="30" height=".7"/>
 </g>
</svg>`;

let hearthJs = fs.readFileSync(path.join(ROOT, 'js/hearth-button.js'), 'utf8');

// Replace old scene--surf
const surfStart = hearthJs.indexOf('<!-- ============ 2 · BREAKING WAVE ============ -->');
const surfEnd = hearthJs.indexOf('<!-- ============ 3 · FOCUS FLOW ============ -->');
if (surfStart !== -1 && surfEnd !== -1) {
    hearthJs = hearthJs.substring(0, surfStart) + SWELL_SURF_SVG + '\n\n' + hearthJs.substring(surfEnd);
    console.log('Replaced ocean wave with rolling swell in hearth-button.js');
}

// Update mapAtmoToScene in hearth-button.js
const oldMapAtmo = `        mapAtmoToScene(atmo) {
            if (!atmo) return 'forest';
            const a = String(atmo).toLowerCase();
            if (a.includes('rain')) return 'rain';
            if (a.includes('surf') || a.includes('ocean') || a.includes('sleep') || a.includes('sea')) return 'surf';
            if (a.includes('focus') || a.includes('mix') || a.includes('aurora')) return 'aurora';
            return 'forest';
        }`;

const newMapAtmo = `        mapAtmoToScene(atmo) {
            if (!atmo) return 'forest';
            const a = String(atmo).toLowerCase();
            if (a.includes('rain') || a.includes('thunder') || a.includes('storm') || a.includes('drizzle')) return 'rain';
            if (a.includes('surf') || a.includes('ocean') || a.includes('sleep') || a.includes('sea') || a.includes('swell') || a.includes('tide') || a.includes('water')) return 'surf';
            if (a.includes('forest') || a.includes('wind') || a.includes('tree') || a.includes('nature') || a.includes('air') || a.includes('breeze') || a.includes('cricket')) return 'forest';
            if (a.includes('focus') || a.includes('aurora') || a.includes('gamma') || a.includes('flow') || a.includes('clarity')) return 'aurora';
            return 'forest';
        }`;

if (hearthJs.includes(oldMapAtmo)) {
    hearthJs = hearthJs.replace(oldMapAtmo, newMapAtmo);
    console.log('Updated mapAtmoToScene in hearth-button.js');
}

fs.writeFileSync(path.join(ROOT, 'js/hearth-button.js'), hearthJs, 'utf8');

// ==========================================================================
// 2. UPDATE js/app.js (Smart Journey & Mix Atmosphere Matcher)
// ==========================================================================
let appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');

// Insert detectAtmosphereFromJourney before applyInstantTherapyPreset
if (!appJs.includes('function detectAtmosphereFromJourney(')) {
    const matcherFunc = `function detectAtmosphereFromJourney(title, sub, noiseType, presetKey, tags) {
    var text = [title, sub, noiseType, presetKey, (Array.isArray(tags) ? tags.join(' ') : '')].filter(Boolean).join(' ').toLowerCase();

    // 1. Rain keywords
    if (text.includes('rain') || text.includes('thunder') || text.includes('storm') || text.includes('drizzle') || text.includes('water') || text.includes('shower') || text.includes('stress')) {
        return 'rain';
    }
    // 2. Ocean / Surf / Deep Sleep keywords
    if (text.includes('ocean') || text.includes('surf') || text.includes('sea') || text.includes('tide') || text.includes('swell') || text.includes('wave') || text.includes('coastal') || text.includes('sleep') || text.includes('bedtime') || text.includes('sanctuary')) {
        return 'surf';
    }
    // 3. Forest / Nature / Wind keywords
    if (text.includes('forest') || text.includes('cricket') || text.includes('nature') || text.includes('pine') || text.includes('tree') || text.includes('wood') || text.includes('wind') || text.includes('breeze') || text.includes('twilight') || text.includes('air')) {
        return 'forest';
    }
    // 4. Focus / Gamma / Neural Clarity keywords
    if (text.includes('focus') || text.includes('gamma') || text.includes('flow') || text.includes('clarity') || text.includes('40hz') || text.includes('40 hz') || text.includes('alpha') || text.includes('beta') || text.includes('binaural') || text.includes('solfeggio') || text.includes('binding') || text.includes('sensory')) {
        return 'focus';
    }
    // 5. Fallback based on noise type
    if (noiseType === 'rain') return 'rain';
    if (noiseType === 'ocean') return 'surf';
    if (noiseType === 'pink') return 'rain';
    if (noiseType === 'brown') return 'forest';

    return 'forest';
}

`;
    const targetApply = 'function applyInstantTherapyPreset(presetKey) {';
    appJs = appJs.replace(targetApply, matcherFunc + targetApply);
    console.log('Inserted detectAtmosphereFromJourney in js/app.js');
}

// Update applyInstantTherapyPreset atmoTheme calculation
appJs = appJs.replace(
    /const atmoTheme = \(presetKey === 'total-reset'\) \? 'rain' : \(\(presetKey === 'focus' \|\| presetKey === 'gamma-sweep'\) \? 'focus' : 'mix'\);/,
    "const atmoTheme = detectAtmosphereFromJourney(journeyName || (meta ? meta.title : ''), subText, '', presetKey, []);"
);

// Update loadAndPlayMixInHearth atmoTheme calculation
const oldMixAtmo = `    var atmoTheme = 'mix';
    var nType = s.noiseType || f.noiseType;
    if (nType === 'rain') atmoTheme = 'rain';
    else if (nType === 'ocean') atmoTheme = 'surf';
    else if (gammaActive) atmoTheme = 'focus';`;

const newMixAtmo = `    var atmoTheme = detectAtmosphereFromJourney(cleanName, sub, s.noiseType || f.noiseType, f.id, layers);`;

if (appJs.includes(oldMixAtmo)) {
    appJs = appJs.replace(oldMixAtmo, newMixAtmo);
    console.log('Updated loadAndPlayMixInHearth atmoTheme in js/app.js');
}

// Update loadAndPlayPresetInHearth atmoTheme calculation
const oldPresetAtmo = `    var atmoTheme = 'mix';
    if (presetKey === 'total-reset') atmoTheme = 'rain';
    else if (presetKey === 'sleep') atmoTheme = 'surf';
    else if (presetKey === 'focus' || presetKey === 'gamma-sweep') atmoTheme = 'focus';`;

const newPresetAtmo = `    var atmoTheme = detectAtmosphereFromJourney(title, sub, '', presetKey, []);`;

if (appJs.includes(oldPresetAtmo)) {
    appJs = appJs.replace(oldPresetAtmo, newPresetAtmo);
    console.log('Updated loadAndPlayPresetInHearth atmoTheme in js/app.js');
}

fs.writeFileSync(path.join(ROOT, 'js/app.js'), appJs, 'utf8');

// ==========================================================================
// 3. UPDATE style.css (Softer, Ethereal Pause Text and Non-Intrusive Icons)
// ==========================================================================
let styleCss = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');

const targetLabelStyles = `.hearth-circle-btn .hearth-action-icon,
.hearth-circle-btn .hearth-label,
.hearth-circle-btn .hearth-sublabel {
    position: relative;
    z-index: 6;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
    pointer-events: none;
}`;

const refinedLabelStyles = `.hearth-circle-btn .hearth-action-icon,
.hearth-circle-btn .hearth-label,
.hearth-circle-btn .hearth-sublabel {
    position: relative;
    z-index: 6;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9);
    pointer-events: none;
    transition: opacity 0.4s ease, transform 0.4s ease, color 0.4s ease;
}

.hearth-circle-btn .hearth-action-icon {
    margin-bottom: 4px;
    color: rgba(255, 255, 255, 0.92);
}

.hearth-circle-btn .hearth-label {
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.5px;
    color: rgba(255, 255, 255, 0.95);
}

.hearth-circle-btn .hearth-sublabel {
    font-size: 11px;
    color: rgba(220, 240, 255, 0.7);
    margin-top: 2px;
}

/* Playing state: unobtrusive, softer, translucent text so artwork is completely visible */
.hearth-circle-btn.playing .hearth-action-icon {
    color: rgba(220, 255, 245, 0.65) !important;
    opacity: 0.6 !important;
    transform: scale(0.82) !important;
    filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.8));
}

.hearth-circle-btn.playing .hearth-label {
    font-size: 11.5px !important;
    font-weight: 500 !important;
    color: rgba(255, 255, 255, 0.6) !important;
    letter-spacing: 2.2px !important;
    text-transform: uppercase !important;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.9) !important;
}

.hearth-circle-btn.playing .hearth-sublabel {
    font-size: 9.5px !important;
    font-weight: 400 !important;
    color: rgba(180, 220, 240, 0.45) !important;
    letter-spacing: 0.3px !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9) !important;
}`;

if (styleCss.includes(targetLabelStyles)) {
    styleCss = styleCss.replace(targetLabelStyles, refinedLabelStyles);
    console.log('Updated label and pause styling in style.css');
}

fs.writeFileSync(path.join(ROOT, 'style.css'), styleCss, 'utf8');

// ==========================================================================
// 4. SYNC ACROSS ALL 3 DIRECTORIES
// ==========================================================================
const targets = ['style.css', 'js/hearth-button.js', 'js/app.js'];

targets.forEach(rel => {
    const src = path.join(ROOT, rel);
    const wDest = path.join(ROOT, 'www', rel);
    const iDest = path.join(ROOT, 'ios/App/App/public', rel);
    
    fs.mkdirSync(path.dirname(wDest), { recursive: true });
    fs.mkdirSync(path.dirname(iDest), { recursive: true });
    
    fs.copyFileSync(src, wDest);
    fs.copyFileSync(src, iDest);
    console.log('Synced:', rel);
});
