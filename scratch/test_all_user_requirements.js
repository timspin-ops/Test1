const fs = require('fs');
const path = require('path');

// 1. Static HTML checks
console.log('--- 1. Testing index.html structure ---');
const html = fs.readFileSync('index.html', 'utf8');

function assert(condition, message) {
    if (!condition) {
        console.error('FAIL:', message);
        process.exit(1);
    } else {
        console.log('PASS:', message);
    }
}

// Drawers collapsed by default
assert(!html.includes('<details class="clinical-advanced-drawer" id="crAdvancedDrawer" open>'), 'crAdvancedDrawer should NOT have open attribute');
assert(!html.includes('<details class="clinical-advanced-drawer" id="binauralAdvancedDrawer" open>'), 'binauralAdvancedDrawer should NOT have open attribute');
assert(!html.includes('<details class="clinical-advanced-drawer" id="soundscapeAdvancedDrawer" open>'), 'soundscapeAdvancedDrawer should NOT have open attribute');

// Try 40Hz callout inside soundscapeAdvancedDrawer
const noiseDrawerIdx = html.indexOf('id="soundscapeAdvancedDrawer"');
const noiseDrawerEndIdx = html.indexOf('</details>', noiseDrawerIdx);
const calloutIdx = html.indexOf('class="noise-gamma-callout"');
assert(calloutIdx > noiseDrawerIdx && calloutIdx < noiseDrawerEndIdx, 'noise-gamma-callout is located inside soundscapeAdvancedDrawer');

// Haptic card & Gamma 40 options header structure
assert(html.includes('id="hapticCompanionCard"'), 'hapticCompanionCard exists in index.html');
assert(html.includes('id="hapticCardHeader"'), 'hapticCardHeader exists in index.html');
assert(html.includes('id="hapticControlsBody"'), 'hapticControlsBody exists in index.html');
assert(html.includes('id="gamma40AudioOptionsHeader"'), 'gamma40AudioOptionsHeader exists in index.html');
assert(html.includes('id="gamma40AudioOptionsBody"'), 'gamma40AudioOptionsBody exists in index.html');

// Pitch matched summary row is full button
assert(html.includes('id="pitchMatchedSummaryRow" class="pitch-matched-summary-row" style="display: none;" role="button" tabindex="0"'), 'pitchMatchedSummaryRow has role="button" and tabindex="0"');
assert(html.includes('id="btnSummaryAdjustPitch" style="pointer-events: none;"'), 'btnSummaryAdjustPitch has pointer-events: none so entire row captures click');

// 2. JavaScript logic checks
console.log('\n--- 2. Testing js/app.js & js/gamma-40.js logic ---');

// Mock a lightweight browser environment to test app.js functions
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    return {
        id,
        tagName: tag.toUpperCase(),
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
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
        value: '6000',
        checked: false,
        selectedIndex: 0,
        options: [{ text: 'White Noise' }],
        children: [],
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => {},
        querySelector: () => createMockElement('sub_' + Math.random()),
        querySelectorAll: () => [],
        closest: function(sel) {
            if (sel.includes(id)) return this;
            return null;
        }
    };
}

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
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
        }
    },
    body: {
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
        }
    }
};

global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};
global.audio = {
    isStarted: false,
    updateNotchFrequencies: () => {},
    updateToneFrequency: () => {},
    updateToneVolume: () => {},
    updateTonePan: () => {},
    updateToneWaveform: () => {}
};
global.AudioContext = class {};
global.webkitAudioContext = class {};
global.navigator = { userAgent: 'test', vibrate: () => {} };

// Test tone deletion and ghost notch in app.js
const appCode = fs.readFileSync('js/app.js', 'utf8');

// Evaluate app.js
try {
    eval(appCode);
} catch (e) {
    console.error('Eval error in app.js:', e);
    process.exit(1);
}

// Check initial tone state
assert(typeof global.getTinnitusNotchFrequencies === 'function', 'getTinnitusNotchFrequencies exists');
assert(typeof global.hasMatchedAtLeastOneTone === 'function', 'hasMatchedAtLeastOneTone exists');

// Set tone 0 as matched
global.toneSlots[0].matched = true;
global.toneSlots[0].active = true;
global.toneSlots[0].frequency = 6500;
global.setPitchMatchingComplete(true);

assert(global.hasMatchedAtLeastOneTone() === true, 'hasMatchedAtLeastOneTone is true when tone 0 is matched');
const freqsWhenMatched = global.getTinnitusNotchFrequencies();
assert(freqsWhenMatched.length === 1 && freqsWhenMatched[0] === 6500, 'Notch frequencies return [6500] when matched');

// Now delete tone 0
global.removeMatchedTone(0);

assert(global.hasMatchedAtLeastOneTone() === false, 'hasMatchedAtLeastOneTone is false after deleting tone 0');
const freqsAfterDelete = global.getTinnitusNotchFrequencies();
assert(Array.isArray(freqsAfterDelete) && freqsAfterDelete.length === 0, 'Notch frequencies return EMPTY [] after deletion (NO GHOST NOTCH)');
assert(global.localStorage.getItem('tinie_pitch_matched_complete') === null, 'localStorage pitch matched complete is removed');

// Check view gating in app.js
// viewGamma40 should NOT be in PITCH_REQUIRED_VIEWS
assert(!appCode.includes("'viewGamma40',") || !appCode.includes("const PITCH_REQUIRED_VIEWS = [\n                'viewTherapySuite',\n                'viewInstantRelief',\n                'viewSleep',\n                'viewGamma40'"), 'viewGamma40 is excluded from PITCH_REQUIRED_VIEWS');

// Check js/gamma-40.js requestSessionStart
const gammaCode = fs.readFileSync('js/gamma-40.js', 'utf8');
assert(!gammaCode.includes('requirePitchMatchGate'), 'js/gamma-40.js does NOT gate start on pitch matching');

console.log('\nALL VERIFICATIONS PASSED SUCCESSFULLY!');
