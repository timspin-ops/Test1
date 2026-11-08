const fs = require('fs');

// Harness from test_hearth_loading_and_visualizer_rules.js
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
        open: false,
        get children() { return children; },
        appendChild: (child) => { children.push(child); return child; },
        getContext: () => ({
            clearRect: () => {}, beginPath: () => {}, moveTo: () => {}, lineTo: () => {},
            stroke: () => {}, fill: () => {}, arc: () => {}, fillRect: () => {},
            fillText: () => {}, measureText: () => ({ width: 10 }),
            createLinearGradient: () => ({ addColorStop: () => {} }),
            closePath: () => {}, save: () => {}, restore: () => {},
            getImageData: () => ({ data: [] }), putImageData: () => {},
            createImageData: () => ({ data: new Uint8ClampedArray(4) }),
            drawImage: () => {},
            setLineDash: () => {}, strokeStyle: '', fillStyle: '', lineWidth: 1
        }),
        querySelector: () => createMockElement('el', 'div'),
        querySelectorAll: () => [],
        addEventListener: () => {}
    };
}

let activeViewId = 'viewReliefNow';
let views = {};
['viewReliefNow', 'viewSleepBetter', 'viewFindMySound', 'viewMyProgress', 'viewTherapySuite', 'viewNoise', 'viewCR', 'viewCustomBinaural', 'viewPitchMatch'].forEach(v => {
    views[v] = createMockElement(v);
});

const bodyAttrs = {};
const bodyClasses = new Set(['consumer-mode']);
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: (sel) => {
        if (sel === '.app-view') return Object.values(views);
        return [];
    },
    querySelector: (sel) => {
        if (sel === '.app-view.active') return views[activeViewId];
        return null;
    },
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

let noiseStartedWith = null;
let crStartedWith = null;
global.audio = {
    isStarted: true,
    init() { this.isStarted = true; },
    stopAll() {},
    stopNoise() {},
    startNoise(type, vol, notchEnabled, matchedFreq, notchWidth, targets) {
        noiseStartedWith = { type, vol, notchEnabled, matchedFreq, notchWidth, targets };
    },
    startCRTherapy(targets, range, vol, dur, opts) {
        crStartedWith = { targets, range, vol, dur, opts };
    },
    stopCRTherapy() {}
};

require('../js/app.js');

console.log('--- TEST 1: UNMATCHED ---');
global.playAtmosphereWithNotch('forest');
console.log('Unmatched noiseStartedWith:', noiseStartedWith);

console.log('--- TEST 2: MATCHED VIA toneSlots ---');
global.toneSlots[0].matched = true;
global.toneSlots[0].frequency = 6500;
global.toneSlots[0].active = true;
global.playAtmosphereWithNotch('forest');
console.log('Matched noiseStartedWith:', noiseStartedWith);

console.log('--- TEST 3: SELECT ATMOSPHERE CLICK ---');
global.selectAtmosphere('rain', true);
console.log('Select Atmosphere rain noiseStartedWith:', noiseStartedWith);
