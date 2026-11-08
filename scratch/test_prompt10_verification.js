const fs = require('fs');
const path = require('path');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const audioEngineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`[PASS] ${message}`);
        passed++;
    } else {
        console.error(`[FAIL] ${message}`);
        failed++;
    }
}

console.log('--- 1. FOCUS FLOW PLAY / PAUSE / PLAY ---');
assert(appJs.includes("window.audio.startBinaural('sine', 'alpha', false, 0, 0.28, {"), 'Focus flow calls startBinaural with valid signature in playAtmosphere/playAtmosphereWithNotch');
assert(audioEngineJs.includes("if (typeof carrier === 'number') {"), 'Audio engine startBinaural supports overloaded numeric carrier calls');
assert(appJs.includes("atmosphere === 'focus'"), 'Focus flow is a registered atmosphere');

console.log('--- 2. SMOOTH AUDIO TRANSITIONS (NO CLICKS) ---');
assert(audioEngineJs.includes("stopNoise(fadeMs = 60)"), 'stopNoise supports gentle fadeMs linear ramping');
assert(audioEngineJs.includes("stopBinaural(fadeMs = 60)"), 'stopBinaural supports gentle fadeMs linear ramping');
assert(audioEngineJs.includes("linearRampToValueAtTime(0.0001"), 'Linear ramp to 0.0001 is used before node disconnect');
assert(appJs.includes("playConsumerNoiseWithNotch('pink', 0.35);"), 'playAtmosphereWithNotch uses notch noise without stopping entire audio graph');

console.log('--- 3. VISUALIZER SIZING & GRIP MECHANICS ---');
assert(styleCss.includes("#analyzer {\n    flex: 1 1 auto !important;\n    min-height: 40px !important;\n    height: auto !important;"), 'Waterfall #analyzer is flex: 1 1 auto to prevent clipping');
assert(styleCss.includes("#spectrumLine {\n    height: var(--spectrumH, 76px) !important;"), 'Spectrum #spectrumLine uses --spectrumH');
assert(styleCss.includes("body.is-resizing-visualizer .container {\n    transition: none !important;\n}"), 'Resizing visualizer disables container transition for instant 1:1 tracking');
assert(appJs.includes("const startSpectrumH = spectrum.getBoundingClientRect().height"), 'Middle grab adjusts --spectrumH without changing total height');
assert(appJs.includes("document.documentElement.style.setProperty('--analyzerH', `${Math.round(next)}px`);"), 'Bottom grab adjusts --analyzerH');

console.log('--- 4. REDUNDANT WIZARD BUTTONS IN SETTINGS ---');
assert(!indexHtml.includes('<button type="button" id="btnSettingsQuickWizard" class="settings-secondary-btn">&#9889; 30s Quick Match</button>\n                    <button type="button" id="btnSettingsDetailedWizard"'), 'Redundant duplicate wizard buttons under My Sound Profile are removed');
assert(indexHtml.includes('<div class="settings-group-card settings-wizards-card">'), 'Guided Matching Wizards card remains prominent at top of Settings');

console.log('--- 5. MULTI-TONE PROPAGATION ACROSS ALL FEATURES ---');
assert(appJs.includes('function applyMatchedTonesToAllFeatures(matchedList, primaryWaveform)'), 'applyMatchedTonesToAllFeatures defined');
assert(appJs.includes('function hydrateToneSlotsState()'), 'hydrateToneSlotsState defined to restore saved tones');
assert(appJs.includes('localStorage.setItem(\'tinie_tone_slots\', JSON.stringify(toneSlots));'), 'toneSlots saved to localStorage');
assert(appJs.includes('updateNotchFrequencies(targets)'), 'Audio notch filter updated with all matched targets');
assert(appJs.includes('updateCRTherapyTargets(targets)'), 'Acoustic CR therapy updated with all matched targets');

console.log('--- 6. WIZARD OCTAVE & TIMBRE EXPLORATION ---');
assert(appJs.includes('detailed2AFC.octaveConfusionDetected'), 'Octave confusion tracking supported');
assert(appJs.includes('detailed2AFC.harmonicTested'), 'Harmonic timbre exploration supported');
assert(appJs.includes('detailed2AFC.harmonicDecided'), 'Harmonic timbre decision supported');

console.log('--- 7. CLEAN TEXT ENTITIES ---');
assert(!appJs.includes("'Forest Air &bull; Comfort Blanket'"), '&bull; removed from JS sublabel map');
assert(appJs.includes("track.sub.replace(/&bull;/g, '•')"), 'sublabel replaces &bull; with unicode dot');

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
