const fs = require('fs');
const assert = require('assert');

// 1. Verify CSS has body[data-atmo="sleep"] and 5.6s pulse
const css = fs.readFileSync('style.css', 'utf8');
assert(css.includes('body[data-atmo="sleep"] .hearth-circle-btn'), 'CSS must include body[data-atmo="sleep"]');
assert(css.includes('5.6s'), 'CSS must use 5.6s coherent breathing pulse');

// 2. Setup mock DOM and run logic
const domElements = {};
function createMockElement(id, tag = 'div') {
    const classes = new Set();
    const attrs = {};
    let children = [];
    return {
        id,
        tagName: tag.toUpperCase(),
        style: {
            display: '',
            setProperty: function(prop, val) { this[prop] = val; },
            getPropertyValue: function(prop) { return this[prop] || ''; }
        },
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
        value: '',
        dataset: {},
        options: [{ text: 'Noise' }],
        selectedIndex: 0,
        checked: false,
        hidden: true,
        get children() { return children; },
        appendChild: (child) => { children.push(child); return child; },
        querySelector: () => createMockElement('dyn', 'div'),
        querySelectorAll: () => [],
        addEventListener: () => {}
    };
}

const bodyAttrs = {};
const bodyClasses = new Set(['consumer-mode']);
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    documentElement: { style: { setProperty: () => {} } },
    addEventListener: () => {},
    body: {
        classList: {
            add: (c) => bodyClasses.add(c),
            remove: (c) => bodyClasses.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? bodyClasses.add(c) : bodyClasses.delete(c); } else { bodyClasses.has(c) ? bodyClasses.delete(c) : bodyClasses.add(c); } },
            contains: (c) => bodyClasses.has(c)
        },
        setAttribute: (k, v) => { bodyAttrs[k] = String(v); },
        getAttribute: (k) => bodyAttrs[k] || null
    }
};

global.window = global;
global.window.addEventListener = () => {};
global.localStorage = {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; },
    clear() { this._data = {}; }
};
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};

// Mock audio
let noiseStarted = false;
global.audio = {
    isStarted: true,
    init() { this.isStarted = true; },
    stopAll() {},
    stopNoise() {},
    startNoise(type, vol) { noiseStarted = true; },
    startCRTherapy() {},
    stopCRTherapy() {}
};

// Load app.js
require('../js/app.js');

// Test 1: Standard default favorites has total-reset (Notch + CR + Binaural)
const defaults = global.getQuickFavorites();
assert(defaults.includes('total-reset'), 'Standard default quick favorites must include total-reset');
assert.strictEqual(defaults[0], 'total-reset', '#1 standard default favorite must be total-reset');
console.log('✓ Test 1: Standard default favorite is Total Multi-Modal Reset (Notch + CR + Binaural).');

// Test 2: Starting bedtime in Sleep Better binds to Hearth button
global.consumerState = { isPlayingHearth: false, sleepTimerMinutes: 45, currentTrack: null };
const sleepBtn = global.document.getElementById('btnStartSleepBetter');
const sleepLabel = global.document.getElementById('sleepHearthLabel');
const hearthBtn = global.document.getElementById('btnHearthRelief');
const hearthLabel = global.document.getElementById('hearthLabel');
const hearthSub = global.document.getElementById('hearthSublabel');
const hearthEmoji = global.document.getElementById('hearthEmoji');

global.toggleSleepPlaybackWithNotch();

assert.strictEqual(global.consumerState.isPlayingHearth, true, 'consumerState.isPlayingHearth must be true');
assert.strictEqual(global.consumerState.currentTrack.type, 'sleep', 'currentTrack.type must be sleep');
assert.strictEqual(global.consumerState.currentTrack.name, 'Bedtime Rest', 'currentTrack.name must be Bedtime Rest');
assert.strictEqual(bodyAttrs['data-atmo'], 'sleep', 'Body data-atmo must be sleep');

assert(hearthBtn.classList.contains('playing'), 'Hearth button must have .playing class');
assert.strictEqual(hearthLabel.textContent, 'Playing Bedtime Rest', 'Hearth button must show Playing Bedtime Rest');
assert(hearthSub.textContent.includes('45m Fade'), 'Hearth sublabel must show fade time');
assert.strictEqual(hearthEmoji.textContent, '⏸', 'Hearth emoji must show pause icon');
console.log('✓ Test 2: Bedtime playback immediately labels Hearth button ("Playing Bedtime Rest") with sleep atmo.');

// Test 3: Pausing via Hearth button on Sanctuary screen
global.toggleHearthPlayback();
assert.strictEqual(global.consumerState.isPlayingHearth, false, 'consumerState.isPlayingHearth must be false after pause');
assert(!hearthBtn.classList.contains('playing'), 'Hearth button must not have .playing class when paused');
assert.strictEqual(hearthLabel.textContent, 'Play Bedtime Rest', 'Hearth button must show Play Bedtime Rest when paused');
console.log('✓ Test 3: Hearth button pauses bedtime audio and reflects paused state.');

// Test 4: Resuming via Hearth button on Sanctuary screen
global.toggleHearthPlayback();
assert.strictEqual(global.consumerState.isPlayingHearth, true, 'consumerState.isPlayingHearth must be true after resume');
assert(hearthBtn.classList.contains('playing'), 'Hearth button must have .playing class when resumed');
assert.strictEqual(hearthLabel.textContent, 'Playing Bedtime Rest', 'Hearth button resumes Playing Bedtime Rest');
console.log('✓ Test 4: Hearth button resumes bedtime audio smoothly.');

console.log('\nALL BEDTIME HEARTH BINDING TESTS PASSED 100%!');
