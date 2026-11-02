const fs = require('fs');

console.log('=== TEST: FEEDBACK REFINEMENTS ===');

const html = fs.readFileSync('index.html', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Static HTML checks
assert(!html.includes('id="btnToggleMainVisualizer"'), 'Live Sound Waves toggle button is removed from home screen');
assert(html.includes('id="consumerQuickFavsRow"'), 'Quick Favorites row exists in Relief Now');
assert(html.includes('id="consumerSettingsModal"'), 'Consumer Settings modal exists');
assert(html.includes('id="quickMixModal"'), 'Quick Mix modal exists');
assert(html.includes('id="toggleMainVisualizerSetting"'), 'Main visualizer setting checkbox exists');

// 2. Logic & Mock execution checks
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    const classes = new Set();
    const attrs = {};
    return {
        id,
        tagName: tag.toUpperCase(),
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? classes.add(c) : classes.delete(c); } else { classes.has(c) ? classes.delete(c) : classes.add(c); } },
            contains: (c) => classes.has(c)
        },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] || null,
        removeAttribute: (k) => { delete attrs[k]; },
        hasAttribute: (k) => attrs[k] !== undefined,
        textContent: '',
        value: '65',
        addEventListener: () => {},
        querySelectorAll: () => [],
        querySelector: () => createMockElement('sub_' + Math.random()),
        appendChild: () => {}
    };
}

const bodyMock = createMockElement('body', 'body');
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: (sel) => {
        if (sel === '.tab-bar-item') {
            return [
                document.getElementById('btnTabReliefNow'),
                document.getElementById('btnTabSleepBetter'),
                document.getElementById('btnTabFindSound'),
                document.getElementById('btnTabMyProgress')
            ];
        }
        return [];
    },
    querySelector: () => createMockElement('sub_' + Math.random()),
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: { style: { setProperty: () => {}, getPropertyValue: () => '' } },
    body: bodyMock
};

global.window = global;
global.window.addEventListener = () => {};

let startNoiseCalls = [];
global.audio = {
    isStarted: true,
    ensureRunning: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    startNoise: (type, vol, notchOn, baseFreq, notchWidth, targets) => {
        startNoiseCalls.push({ type, vol, notchOn, baseFreq, notchWidth, targets });
    },
    stopNoise: () => {},
    stopAll: () => {},
    updateNotchFrequencies: () => {}
};

const appCode = fs.readFileSync('js/app.js', 'utf8');
eval(appCode);

// Set matched tone to 6800 Hz
global.toneSlots[0].matched = true;
global.toneSlots[0].frequency = 6800;

// Test playAtmosphereWithNotch
startNoiseCalls = [];
global.playAtmosphereWithNotch('forest');

assert(startNoiseCalls.length > 0, 'startNoise called during atmosphere playback');
assert(startNoiseCalls[0].notchOn === true, 'Notch is enabled in Relief Now');
assert(startNoiseCalls[0].baseFreq === 6800, 'Matched pitch 6800 Hz passed as notch target');
assert(startNoiseCalls[0].targets.includes(6800), '6800 Hz included in targets array');

// Test body attribute set for color shift
assert(bodyMock.getAttribute('data-atmo') === 'forest', 'Body data-atmo set for gentle color shift');

// Test toggleSleepPlaybackWithNotch
startNoiseCalls = [];
global.toggleSleepPlaybackWithNotch();
assert(startNoiseCalls.length > 0, 'startNoise called in Sleep Better');
assert(startNoiseCalls[0].notchOn === true, 'Notch is enabled in Sleep Better');
assert(startNoiseCalls[0].baseFreq === 6800, 'Matched pitch passed in Sleep Better');

// Test Quick Favorites saving
global.saveCustomMixToFavorites('Test Custom Mix');
const rawFavs = storage['tinie_consumer_favs'];
assert(rawFavs && rawFavs.includes('Test Custom Mix'), 'Custom mix saved to favorites');

console.log('\n✓ ALL USER FEEDBACK TESTS PASSED 100%!');
process.exit(0);
