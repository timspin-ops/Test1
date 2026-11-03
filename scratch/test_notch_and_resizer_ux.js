const fs = require('fs');
const assert = require('assert');

// 1. Static HTML inspection
const html = fs.readFileSync('index.html', 'utf8');
assert(html.includes('id=\"analyzerSplitGrip\"'), '#analyzerSplitGrip must exist');
assert(html.includes('id=\"splitGripHint\"'), '#splitGripHint must exist');
assert(html.includes('SPLIT DIVIDER'), 'Split divider badge must exist');
assert(html.includes('id=\"analyzerResizeGrip\"'), '#analyzerResizeGrip must exist');
assert(html.includes('id=\"resizePanelHint\"'), '#resizePanelHint must exist');
assert(html.includes('id=\"toggleAtmoCRSetting\"'), '#toggleAtmoCRSetting must exist');

// 2. CSS inspection
const css = fs.readFileSync('style.css', 'utf8');
assert(css.includes('.analyzer-split-grip::before'), 'Split grip must have touch hitbox');
assert(css.includes('#analyzerResizeGrip::before'), 'Resize grip must have touch hitbox');
assert(css.includes('.split-grip-badge'), 'Split badge must be styled');

console.log('Static assertions passed!');

// 3. Setup mock DOM
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; },
    clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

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
        getBoundingClientRect: () => ({ height: 255, width: 600 }),
        querySelector: () => createMockElement('el', 'div'),
        querySelectorAll: () => [],
        addEventListener: function(event, handler) {
            this._handlers = this._handlers || {};
            this._handlers[event] = handler;
        },
        dispatchEvent: function(event, data) {
            if (this._handlers && this._handlers[event]) this._handlers[event](data || {});
        }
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
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};

let noiseArgs = null;
let crArgs = null;
global.audio = {
    isStarted: true,
    init() { this.isStarted = true; },
    stopAll() {},
    stopNoise() {},
    startNoise(type, vol, notchEnabled, matchedFreq, notchWidth, targets) {
        noiseArgs = { type, vol, notchEnabled, matchedFreq, notchWidth, targets };
    },
    startCRTherapy(targets, range, vol, dur, opts) {
        crArgs = { targets, range, vol, dur, opts };
    },
    stopCRTherapy() {}
};

// Setup default checked on toggleAtmoCRSetting to match index.html
const crToggleMock = createMockElement('toggleAtmoCRSetting', 'input');
crToggleMock.checked = true;
domElements['toggleAtmoCRSetting'] = crToggleMock;

require('../js/app.js');

// Test 1: Forest Air with matched tone must notch and start CR therapy
global.toneSlots[0].matched = true;
global.toneSlots[0].frequency = 7200;
global.toneSlots[0].active = true;

noiseArgs = null;
crArgs = null;
global.playAtmosphereWithNotch('forest');

assert(noiseArgs !== null, 'Noise must start');
assert.strictEqual(noiseArgs.type, 'brown', 'Forest Air must use brown noise');
assert.strictEqual(noiseArgs.notchEnabled, true, 'Noise must be notched when tone is matched');
assert.strictEqual(noiseArgs.matchedFreq, 7200, 'Matched freq must be 7200');
assert.deepStrictEqual(noiseArgs.targets, [7200], 'Targets must include 7200');
assert(crArgs !== null, 'Acoustic CR therapy must be active with nature soundscape');
assert.deepStrictEqual(crArgs.targets, [7200], 'CR therapy must target matched frequency');
console.log('✓ Test 1: Forest Air automatically notches brown noise and starts CR therapy at 7200 Hz.');

// Test 2: Toggling CR setting off stops CR from atmospheres
const crSettingToggle = global.document.getElementById('toggleAtmoCRSetting');
crSettingToggle.checked = false;
crArgs = null;
global.playAtmosphereWithNotch('forest');
assert.strictEqual(noiseArgs.notchEnabled, true, 'Noise remains notched');
assert.strictEqual(crArgs, null, 'CR therapy is disabled when toggle is unchecked');
console.log('✓ Test 2: Acoustic CR with nature toggle allows users to opt-out if they prefer pure notched noise.');

console.log('\nALL NOTCH & VISUALIZER RESIZER TESTS PASSED 100%!');
