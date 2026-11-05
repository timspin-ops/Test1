const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// ==========================================================================
// 1. UPDATE js/audio-engine.js
// ==========================================================================
const audioEnginePath = path.join(ROOT, 'js/audio-engine.js');
let engineJs = fs.readFileSync(audioEnginePath, 'utf8');

// In constructor, initialize intelligentInfillEnabled from localStorage
const constructorTarget = `        this.mediaAudioBuffers = {};
        this.mediaBufferSource = null;`;

const constructorReplacement = `        this.mediaAudioBuffers = {};
        this.mediaBufferSource = null;
        try {
            this.intelligentInfillEnabled = localStorage.getItem('tinie_intelligent_infill') !== 'false';
        } catch (_) {
            this.intelligentInfillEnabled = true;
        }`;

if (engineJs.includes(constructorTarget)) {
    engineJs = engineJs.replace(constructorTarget, constructorReplacement);
    console.log('Initialized intelligentInfillEnabled in audio-engine.js constructor');
}

// Add setIntelligentInfill method
if (!engineJs.includes('setIntelligentInfill(')) {
    const setMethod = `
    setIntelligentInfill(enabled) {
        this.intelligentInfillEnabled = !!enabled;
        try {
            localStorage.setItem('tinie_intelligent_infill', this.intelligentInfillEnabled ? 'true' : 'false');
        } catch (_) {}

        if (!this.intelligentInfillEnabled) {
            if (this.notchFlankSource) {
                try { this.notchFlankSource.stop(); } catch(e){}
                try { this.notchFlankSource.disconnect(); } catch(e){}
                this.notchFlankSource = null;
            }
            if (this.notchFlankGain) {
                try { this.notchFlankGain.disconnect(); } catch(e){}
                this.notchFlankGain = null;
            }
        }
    }
`;
    engineJs = engineJs.replace('playMediaAudioBuffer(buffer) {', setMethod + '\n    playMediaAudioBuffer(buffer) {');
    console.log('Added setIntelligentInfill method to audio-engine.js');
}

// Update needsFlankPresence check to check intelligentInfillEnabled and all nature/field recordings
const oldFlankCheck = `const needsFlankPresence = notchEnabled && notchTargets.length > 0 && matchedFreq >= 2500 && ['brown', 'ocean', 'green', 'media-relaxing-rain', 'media-rain-thunder', 'media-forest-night', 'media-windstorm'].includes(type);`;

const newFlankCheck = `const isDarkSoundscape = type.startsWith('media-') || ['brown', 'ocean', 'surf', 'rain', 'green', 'pink'].includes(type);
        const isIntelligentInfillOn = this.intelligentInfillEnabled !== false;
        const needsFlankPresence = isIntelligentInfillOn && notchEnabled && notchTargets.length > 0 && matchedFreq >= 2000 && isDarkSoundscape;`;

if (engineJs.includes(oldFlankCheck)) {
    engineJs = engineJs.replace(oldFlankCheck, newFlankCheck);
    console.log('Updated needsFlankPresence in audio-engine.js');
}

fs.writeFileSync(audioEnginePath, engineJs, 'utf8');

// ==========================================================================
// 2. UPDATE index.html (Add Intelligent Notch Infill setting card)
// ==========================================================================
const indexPath = path.join(ROOT, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

const targetAtmoSettingCard = `            <!-- 2b. Acoustic CR Reset Tones with Nature Atmospheres Option -->
            <div class="settings-group-card">
                <div class="settings-row-toggle">
                    <div>
                        <strong class="settings-item-title">Acoustic Reset Tones with Nature</strong>
                        <p class="settings-item-sub">Blend gentle coordinated reset tones with Forest Air, Rain, and Surf when your sound profile is matched.</p>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="toggleAtmoCRSetting" checked>
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>`;

const infillSettingCard = `
            <!-- 2c. Intelligent Spectral Notch Infill Option -->
            <div class="settings-group-card">
                <div class="settings-row-toggle">
                    <div style="flex: 1; padding-right: 12px;">
                        <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 3px;">
                            <strong class="settings-item-title">Intelligent Notch Infill</strong>
                            <span class="settings-group-badge" style="color: var(--accent-cyan, #00f0ff); background: rgba(0, 240, 255, 0.12); border-color: rgba(0, 240, 255, 0.25); font-size: 8.5px; padding: 2px 6px;">CLINICAL</span>
                        </div>
                        <p class="settings-item-sub">Energizes lateral inhibition flanks with a whisper-quiet acoustic bed when listening to real nature recordings (ocean, rain, wind). Ensures the tinnitus notch actively suppresses ringing even when nature sounds roll off at high frequencies.</p>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="toggleIntelligentInfillSetting" checked>
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>`;

if (indexHtml.includes(targetAtmoSettingCard) && !indexHtml.includes('id="toggleIntelligentInfillSetting"')) {
    indexHtml = indexHtml.replace(targetAtmoSettingCard, targetAtmoSettingCard + infillSettingCard);
    console.log('Inserted Intelligent Notch Infill setting in index.html');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');

// ==========================================================================
// 3. UPDATE js/app.js (Settings hook & listener)
// ==========================================================================
let appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');

const infillAppFunctions = `
// --- Intelligent Spectral Notch Infill Settings Controller ---
function isIntelligentInfillEnabled() {
    try {
        return localStorage.getItem('tinie_intelligent_infill') !== 'false';
    } catch (_) {
        return true;
    }
}

function initIntelligentInfillToggle() {
    var toggle = document.getElementById('toggleIntelligentInfillSetting');
    if (!toggle) return;
    toggle.checked = isIntelligentInfillEnabled();
    toggle.addEventListener('change', function() {
        var on = toggle.checked;
        try {
            localStorage.setItem('tinie_intelligent_infill', on ? 'true' : 'false');
        } catch (_) {}
        if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
            window.audio.setIntelligentInfill(on);
        }
        if (typeof addLogEntry === 'function') {
            addLogEntry('🔬 Notch Infill', on ? 'Intelligent Notch Infill Enabled' : 'Intelligent Notch Infill Disabled', 'therapy');
        }
    });
}
`;

if (!appJs.includes('function initIntelligentInfillToggle(')) {
    const atmoCRFunc = 'function initAtmoCRResetToggle() {';
    appJs = appJs.replace(atmoCRFunc, infillAppFunctions + '\n' + atmoCRFunc);
    console.log('Added initIntelligentInfillToggle functions to js/app.js');
}

// In app initialization, call initIntelligentInfillToggle
const initAtmoHook = 'initAtmoCRResetToggle();';
if (appJs.includes(initAtmoHook) && !appJs.includes('initIntelligentInfillToggle();')) {
    appJs = appJs.replace(initAtmoHook, initAtmoHook + '\n    initIntelligentInfillToggle();');
    console.log('Hooked initIntelligentInfillToggle into app boot');
}

fs.writeFileSync(path.join(ROOT, 'js/app.js'), appJs, 'utf8');

// ==========================================================================
// 4. SYNC TO www/ AND ios/App/App/public/
// ==========================================================================
const targets = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/audio-engine.js'
];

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
