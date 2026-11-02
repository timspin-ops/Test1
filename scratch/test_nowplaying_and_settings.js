const fs = require('fs');

console.log('=== TEST: NOW PLAYING ISLAND & SETTINGS ENHANCEMENTS ===');

const html = fs.readFileSync('index.html', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Static HTML Checks
assert(html.includes('id="consumerNowPlayingBar"'), 'Consumer Now Playing Bar exists in HTML');
assert(html.includes('id="nowPlayingTitle"'), 'Now Playing title exists');
assert(html.includes('id="btnNowPlayingPause"'), 'Now Playing pause button exists');
assert(html.includes('id="btnNowPlayingStop"'), 'Now Playing stop button exists');

assert(html.includes('id="settingsMembershipTierTitle"'), 'Settings membership title exists');
assert(html.includes('id="btnSettingsUpgrade"'), 'Settings upgrade button exists');
assert(html.includes('id="btnSettingsOpenAbout"'), 'Settings Open About button exists');
assert(html.includes('id="btnSettingsDisclaimers"'), 'Settings Disclaimers button exists');
assert(html.includes('id="toggleMainVisualizerSetting"'), 'Settings visualizer toggle exists');

// 2. Mock DOM & Logic Execution
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
const delegatedListeners = [];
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
        if (sel === '.app-view') {
            return [
                document.getElementById('viewTherapySuite'),
                document.getElementById('viewDashboard'),
                document.getElementById('viewReliefNow')
            ];
        }
        return [];
    },
    querySelector: () => createMockElement('sub_' + Math.random()),
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: (evt, handler) => {
        delegatedListeners.push({ evt, handler });
    },
    documentElement: { style: { setProperty: () => {}, getPropertyValue: () => '' } },
    body: bodyMock
};

global.window = global;
global.window.addEventListener = () => {};
global.window.scrollTo = () => {};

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

// Set matched tone to 6500 Hz
global.toneSlots[0].matched = true;
global.toneSlots[0].frequency = 6500;

// Test playAtmosphereWithNotch updates Now Playing bar
global.playAtmosphereWithNotch('forest');
const nowPlayingBar = document.getElementById('consumerNowPlayingBar');
const nowPlayingTitle = document.getElementById('nowPlayingTitle');

assert(!nowPlayingBar.hasAttribute('hidden'), 'Now Playing bar is visible when audio plays');
assert(nowPlayingTitle.textContent === 'Forest Air', 'Now Playing title shows Forest Air');

// Test click delegation navigates to 3-module Sound Therapy Suite directly
const suiteView = document.getElementById('viewTherapySuite');
suiteView.classList.remove('active');

const clickEvt = {
    target: {
        closest: (sel) => (sel === '#btnOpenQuickMix' || sel.includes('btn-create-mix-trigger')) ? true : null
    },
    preventDefault: () => {},
    stopPropagation: () => {}
};

delegatedListeners.forEach(l => {
    if (l.evt === 'click') l.handler(clickEvt);
});

assert(suiteView.classList.contains('active'), 'Clicking Create Mix button activates 3-module Sound Therapy Suite (viewTherapySuite)');

// Test stopAllComfortAudio hides Now Playing bar
global.stopAllComfortAudio();
assert(nowPlayingBar.hasAttribute('hidden'), 'Now Playing bar is hidden when audio stops');

console.log('\n✓ ALL NOW PLAYING & SETTINGS TESTS PASSED 100%!');
process.exit(0);
