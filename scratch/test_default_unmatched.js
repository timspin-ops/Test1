const fs = require('fs');

console.log('=== TEST: DEFAULT UNMATCHED PITCH & NOTCH BEHAVIOR ===');

// 1. Verify index.html static markup
console.log('\n--- 1. Testing index.html initial defaults ---');
const html = fs.readFileSync('index.html', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

assert(html.includes('id="analyzerTargetBadge" class="analyzer-badge" style="display: none;"'), 'analyzerTargetBadge is hidden by default in index.html');
assert(html.includes('id="collapsedPitchText" class="status-pill">Not Matched Yet</span>'), 'collapsedPitchText defaults to "Not Matched Yet"');
assert(html.includes('id="tabToneSub0">Not matched yet</span>'), 'tabToneSub0 defaults to "Not matched yet"');
assert(html.includes('id="noiseAccordionChip">Pink Noise &bull; Broadband</span>'), 'noiseAccordionChip defaults to Broadband');
assert(html.includes('id="simpleNotchStatusText">🎯 <strong>Tailored Tinnitus Notch:</strong> Not matched yet'), 'simpleNotchStatusText indicates notch not matched yet');
assert(html.includes('id="logActiveTherapy">None Active</div>'), 'logActiveTherapy defaults to "None Active"');
assert(html.includes('id="logPrimaryFreq" style="color: var(--text-secondary); font-size: 20px;">Not Matched Yet</div>'), 'logPrimaryFreq defaults to "Not Matched Yet"');

// 2. Verify js/audio-engine.js startNoise logic
console.log('\n--- 2. Testing js/audio-engine.js startNoise logic ---');
const audioEngineCode = fs.readFileSync('js/audio-engine.js', 'utf8');
assert(audioEngineCode.includes('const rawList = (Array.isArray(notchFrequencies) && notchFrequencies.length > 0)'), 'startNoise checks notchFrequencies length before fallback');
assert(audioEngineCode.includes('const notchTargets = notchEnabled'), 'startNoise respects notchEnabled for targets');

// 3. Test js/app.js state & DOM transitions
console.log('\n--- 3. Testing js/app.js dynamic state transitions ---');

const domElements = {};
function createMockElement(id, tag = 'div') {
    return {
        id,
        tagName: tag.toUpperCase(),
        style: {
            setProperty: () => {},
            getPropertyValue: () => '',
            display: ''
        },
        attributes: {},
        dataset: {},
        classList: {
            add: () => {},
            remove: () => {},
            toggle: () => {},
            contains: () => false
        },
        setAttribute: function(k, v) { this.attributes[k] = v; },
        getAttribute: function(k) { return this.attributes[k] || null; },
        removeAttribute: function(k) { delete this.attributes[k]; },
        hidden: false,
        open: false,
        textContent: '',
        innerHTML: '',
        value: '6000',
        checked: false,
        selectedIndex: 0,
        options: [{ text: 'Pink Noise' }],
        children: [],
        appendChild: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => {},
        querySelector: () => createMockElement('sub_' + Math.random()),
        querySelectorAll: () => [],
        getContext: () => ({
            fillRect: () => {},
            clearRect: () => {},
            beginPath: () => {},
            closePath: () => {},
            save: () => {},
            restore: () => {},
            fillText: () => {},
            strokeText: () => {},
            setLineDash: () => {},
            measureText: () => ({ width: 40 }),
            strokeRect: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            fill: () => {},
            arc: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            getImageData: () => ({ data: new Uint8ClampedArray(4) }),
            createImageData: () => ({ data: new Uint8ClampedArray(4) }),
            putImageData: () => {},
            drawImage: () => {}
        }),
        closest: function() { return null; }
    };
}

global.localStorage = {
    storage: {},
    getItem: function(k) { return this.storage[k] || null; },
    setItem: function(k, v) { this.storage[k] = String(v); },
    removeItem: function(k) { delete this.storage[k]; }
};

global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false }
    },
    body: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false }
    }
};

global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};
global.window.scrollTo = () => {};
global.requestAnimationFrame = () => {};
global.cancelAnimationFrame = () => {};
global.AudioContext = class {};
global.webkitAudioContext = class {};
global.navigator = { userAgent: 'test', vibrate: () => {} };

let lastNoiseCall = null;
global.audio = {
    isStarted: true,
    updateNotchFrequencies: () => {},
    startNoise: (...args) => { lastNoiseCall = args; },
    stopNoise: () => { lastNoiseCall = null; },
    startPitchTone: () => {},
    stopPitchTone: () => {},
    stopHarmonic: () => {},
    updateHarmonicParams: () => {},
    stopBinaural: () => {},
    stopCR: () => {},
    stopCRTherapy: () => {},
    stopAll: () => {},
    init: () => {}
};

// Evaluate app.js
const appCode = fs.readFileSync('js/app.js', 'utf8');
eval(appCode);

// State A: Clean default startup (No tone matched)
console.log('\n--- State A: Default Unmatched State ---');
assert(hasMatchedAtLeastOneTone() === false, 'hasMatchedAtLeastOneTone() is false by default');
assert(getTinnitusNotchFrequencies().length === 0, 'getTinnitusNotchFrequencies() returns empty array []');

// Run UI syncs
syncAnalyzerTargetBadge();
renderToneDeckTabs();
syncModuleVisibility();
updateDashboardMetrics();

const badge = document.getElementById('analyzerTargetBadge');
assert(badge.style.display === 'none', 'analyzerTargetBadge is hidden when unmatched');

const sub0 = document.getElementById('tabToneSub0');
assert(sub0.textContent === 'Not matched yet', 'tabToneSub0 displays "Not matched yet"');

const noiseChip = document.getElementById('noiseAccordionChip');
assert(noiseChip.textContent.includes('Broadband'), 'noiseAccordionChip shows Broadband');

const simpleNotch = document.getElementById('simpleNotchStatusText');
assert(simpleNotch.innerHTML.includes('Not matched yet'), 'simpleNotchStatusText displays "Not matched yet"');

// Test noise playback when unmatched
document.getElementById('masterNoiseToggle').checked = true;
document.getElementById('notchEnabled').checked = true;
updateTherapyMix();

assert(lastNoiseCall !== null, 'audio.startNoise was called');
const [noiseType, noiseVol, notchOn, matchedFreq, notchWidth, targets] = lastNoiseCall;
assert(notchOn === false, 'notchOn passed to startNoise is false when unmatched');
assert(matchedFreq === null, 'matchedFreq passed to startNoise is null when unmatched');
assert(targets.length === 0, 'notch targets passed to startNoise is empty [] when unmatched');

// State B: Tone is matched
console.log('\n--- State B: Tone 1 Matched (6,500 Hz) ---');
document.getElementById('freqSlider').value = '6500';
toneSlots[0].matched = true;
toneSlots[0].frequency = 6500;
primaryToneState = toneSlots[0];
primaryToneMatched = true;

syncAnalyzerTargetBadge();
renderToneDeckTabs();
syncModuleVisibility();
updateDashboardMetrics();

assert(hasMatchedAtLeastOneTone() === true, 'hasMatchedAtLeastOneTone() is true after matching');
assert(badge.style.display === 'inline-flex', 'analyzerTargetBadge is visible when matched');
assert(badge.textContent.includes('6,500 Hz'), 'analyzerTargetBadge displays 6,500 Hz');
assert(sub0.textContent === '6,500 Hz', 'tabToneSub0 displays "6,500 Hz"');
assert(noiseChip.textContent.includes('Notched'), 'noiseAccordionChip shows Notched');
assert(simpleNotch.innerHTML.includes('Active &amp; calibrated'), 'simpleNotchStatusText displays "Active & calibrated"');

updateTherapyMix();
const [type2, vol2, notchOn2, matchedFreq2, width2, targets2] = lastNoiseCall;
assert(notchOn2 === true, 'notchOn passed to startNoise is true when matched');
assert(matchedFreq2 === 6500, 'matchedFreq passed to startNoise is 6500 when matched');
assert(targets2.includes(6500), 'targets passed to startNoise includes 6500 when matched');

// State C: Tone is deleted
console.log('\n--- State C: Tone 1 Deleted ---');
removeMatchedTone(0);

assert(hasMatchedAtLeastOneTone() === false, 'hasMatchedAtLeastOneTone() is false after tone deletion');
assert(badge.style.display === 'none', 'analyzerTargetBadge is hidden again after deletion');
assert(sub0.textContent === 'Not matched yet', 'tabToneSub0 reverts to "Not matched yet"');
assert(noiseChip.textContent.includes('Broadband'), 'noiseAccordionChip reverts to Broadband');

console.log('\nALL DEFAULT UNMATCHED PITCH TESTS PASSED PERFECTLY!');
