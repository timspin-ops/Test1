const fs = require('fs');
const assert = require('assert');

// Mock browser environment
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    const el = {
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
            classes: new Set(),
            add: function(...cls) { cls.forEach(c => this.classes.add(c)); },
            remove: function(...cls) { cls.forEach(c => this.classes.delete(c)); },
            toggle: function(c, force) {
                if (force === undefined) {
                    if (this.classes.has(c)) this.classes.delete(c); else this.classes.add(c);
                } else if (force) {
                    this.classes.add(c);
                } else {
                    this.classes.delete(c);
                }
            },
            contains: function(c) { return this.classes.has(c); }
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
        options: [{ text: 'Pink Noise' }],
        listeners: {},
        children: [],
        getContext: () => ({ save: () => {}, restore: () => {}, setLineDash: () => {}, clearRect: () => {}, beginPath: () => {}, closePath: () => {}, stroke: () => {}, fill: () => {}, moveTo: () => {}, lineTo: () => {}, arc: () => {}, fillRect: () => {}, strokeRect: () => {}, fillText: () => {}, measureText: () => ({ width: 40 }), createLinearGradient: () => ({ addColorStop: () => {} }), getImageData: () => ({ data: [] }), putImageData: () => {}, drawImage: () => {}, createImageData: () => ({ data: new Uint8ClampedArray(400) }) }),
        appendChild: function(child) { this.children.push(child); return child; },
        removeChild: function(child) { this.children = this.children.filter(c => c !== child); return child; },
        replaceChildren: function(...children) { this.children = children; },
        addEventListener: function(event, handler) {
            if (!this.listeners[event]) this.listeners[event] = [];
            this.listeners[event].push(handler);
        },
        removeEventListener: function(event, handler) {
            if (this.listeners[event]) {
                this.listeners[event] = this.listeners[event].filter(h => h !== handler);
            }
        },
        dispatchEvent: function(event) {
            const evType = typeof event === 'string' ? event : event.type;
            const evObj = (typeof event === 'object' && event) ? event : { type: evType, preventDefault: () => {}, stopPropagation: () => {} };
            if (!evObj.preventDefault) evObj.preventDefault = () => {};
            if (!evObj.stopPropagation) evObj.stopPropagation = () => {};
            const handlers = this.listeners[evType] || [];
            handlers.forEach(h => h(evObj));
        },
        querySelector: function(sel) {
            if (sel === '.chip-status') {
                if (!this._statusChild) this._statusChild = createMockElement(id + '_status', 'span');
                return this._statusChild;
            }
            return createMockElement('sub_' + Math.random());
        },
        querySelectorAll: () => [],
        closest: function(sel) {
            if (sel.includes(id)) return this;
            return null;
        }
    };
    return el;
}

global.document = {
    readyState: 'complete',
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: (sel) => {
        if (sel === '.app-view.active') return domElements['viewTherapySuite'];
        return null;
    },
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: { style: { setProperty: () => {}, getPropertyValue: () => '' } },
    body: { classList: { contains: () => false, add: () => {}, remove: () => {}, toggle: () => {} }, style: { setProperty: () => {}, getPropertyValue: () => '' } }
};

global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};
global.window.scrollTo = () => {};
global.navigator = { userAgent: 'test', vibrate: () => {} };
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};
global.Audio = class {
    constructor() { this.src = ''; }
    play() { return Promise.resolve(); }
    pause() {}
    addEventListener() {}
    removeEventListener() {}
};

// Mock Web Audio
class MockGain {
    constructor() {
        this.gain = {
            value: 1,
            setValueAtTime: () => {},
            setTargetAtTime: () => {},
            linearRampToValueAtTime: () => {},
            cancelScheduledValues: () => {}
        };
    }
    connect() {}
    disconnect() {}
}
class MockAudioContext {
    constructor() {
        this.state = 'running';
        this.currentTime = 0;
        this.sampleRate = 44100;
        this.destination = new MockGain();
    }
    createGain() { return new MockGain(); }
    createDynamicsCompressor() {
        return {
            threshold: { setValueAtTime: () => {} },
            knee: { setValueAtTime: () => {} },
            ratio: { setValueAtTime: () => {} },
            attack: { setValueAtTime: () => {} },
            release: { setValueAtTime: () => {} },
            connect: () => {}
        };
    }
    createAnalyser() { return { fftSize: 256, connect: () => {}, getByteFrequencyData: () => {}, getFloatTimeDomainData: () => {} }; }
    createBiquadFilter() { return { type: '', frequency: { setValueAtTime: () => {} }, Q: { setValueAtTime: () => {} }, gain: { setValueAtTime: () => {} }, connect: () => {} }; }
    createOscillator() {
        return {
            type: '',
            frequency: { value: 440, setValueAtTime: () => {}, cancelScheduledValues: () => {}, setTargetAtTime: () => {}, linearRampToValueAtTime: () => {} },
            start: () => {},
            stop: () => {},
            connect: () => {},
            disconnect: () => {}
        };
    }
    createStereoPanner() {
        return {
            pan: { value: 0, setValueAtTime: () => {}, setTargetAtTime: () => {}, cancelScheduledValues: () => {} },
            connect: () => {},
            disconnect: () => {}
        };
    }
    createChannelSplitter() { return { connect: () => {} }; }
    createChannelMerger() { return { connect: () => {} }; }
    createConstantSource() { return { offset: { setValueAtTime: () => {} }, start: () => {}, stop: () => {}, connect: () => {} }; }
    createBufferSource() { return { buffer: null, loop: false, connect: () => {}, start: () => {}, stop: () => {} }; }
    createBuffer(channels, length, sampleRate) {
        return {
            length,
            sampleRate,
            numberOfChannels: channels,
            getChannelData: () => new Float32Array(length)
        };
    }
    resume() { return Promise.resolve(); }
}
global.drawSpectrumAnalyzer = () => {};
global.AudioContext = MockAudioContext;
global.webkitAudioContext = MockAudioContext;

// Load Audio Engine, Gamma 40, App
require('../js/audio-engine.js');
require('../js/gamma-40.js');
require('../js/app.js');

console.log('Testing Dock Chips & Gamma Flow...');

// Ensure Tone 1 is matched so pitch match gate passes
toneSlots[0].matched = true;
toneSlots[0].frequency = 6000;
primaryToneState.frequency = 6000;

// Test 1: Dock Chips toggle standard modules and synchronize Suite UI & Dock
const chipNoise = document.getElementById('dockChipNoise');
const toggleNoise = document.getElementById('masterNoiseToggle');
const badgeNoise = document.getElementById('badgeNoise');
const chipStatusNoise = chipNoise.querySelector('.chip-status');

assert.strictEqual(toggleNoise.checked, false, 'Noise initially OFF');
chipNoise.dispatchEvent('click');
assert.strictEqual(toggleNoise.checked, true, 'Clicking dockChipNoise turns noise toggle ON');
assert.strictEqual(badgeNoise.textContent, 'ACTIVE', 'Suite card badge updates to ACTIVE');
assert.strictEqual(chipStatusNoise.textContent, 'ON', 'dockChipNoise status readout updates to ON');
console.log('✓ PASS: dockChipNoise toggles ON and synchronizes Suite UI and Dock chip');

chipNoise.dispatchEvent('click');
assert.strictEqual(toggleNoise.checked, false, 'Clicking dockChipNoise again turns noise toggle OFF');
assert.strictEqual(badgeNoise.textContent, 'OFF', 'Suite card badge updates to OFF');
assert.strictEqual(chipStatusNoise.textContent, 'OFF', 'dockChipNoise status readout updates to OFF');
console.log('✓ PASS: dockChipNoise toggles OFF and synchronizes Suite UI and Dock chip');

// Test 2: Dock Chip CR toggles Acoustic CR
const chipCR = document.getElementById('dockChipCR');
const toggleCR = document.getElementById('masterTherapyToggle');
const badgeCR = document.getElementById('badgeCR');
const chipStatusCR = chipCR.querySelector('.chip-status');

chipCR.dispatchEvent('click');
assert.strictEqual(toggleCR.checked, true, 'Clicking dockChipCR turns CR toggle ON');
assert.strictEqual(badgeCR.textContent, 'ACTIVE', 'Suite card badge CR updates to ACTIVE');
assert.strictEqual(chipStatusCR.textContent, 'ON', 'dockChipCR status readout updates to ON');
console.log('✓ PASS: dockChipCR toggles ON and synchronizes Suite UI and Dock chip');

chipCR.dispatchEvent('click');
assert.strictEqual(toggleCR.checked, false, 'Clicking dockChipCR turns CR toggle OFF');
console.log('✓ PASS: dockChipCR toggles OFF');

// Test 3: Mutual Exclusion - Gamma 40 cleanly stops when a standard module turns ON
// First start Gamma
window.gamma40.safety.acceptLegalDisclaimer();
window.gamma40.requestSessionStart();
assert.strictEqual(window.gamma40.session.isRunning, true, 'Gamma is running');
const chipStatusGamma = document.getElementById('dockStatusGamma');
assert.strictEqual(chipStatusGamma.textContent, 'ON', 'dockStatusGamma is ON');

// Now click dockChipNoise
chipNoise.dispatchEvent('click');
assert.strictEqual(toggleNoise.checked, true, 'Noise is ON');
assert.strictEqual(window.gamma40.session.isRunning, false, 'Gamma cleanly STOPPED when standard noise was toggled ON');
assert.strictEqual(chipStatusGamma.textContent, 'OFF', 'dockStatusGamma is OFF');
console.log('✓ PASS: Starting standard therapy via dock chip stops Gamma cleanly (Mutual Exclusion)');

// Test 4: Mutual Exclusion - Standard modules stop when Gamma turns ON
assert.strictEqual(toggleNoise.checked, true, 'Noise is currently ON');
const chipGamma = document.getElementById('dockChipGamma');
chipGamma.dispatchEvent('click'); // Starts Gamma
assert.strictEqual(window.gamma40.session.isRunning, true, 'Gamma is now running');
assert.strictEqual(toggleNoise.checked, false, 'Noise was cleanly stopped when Gamma started');
assert.strictEqual(badgeNoise.textContent, 'OFF', 'Suite card badge Noise is OFF');
console.log('✓ PASS: Starting Gamma via dock chip stops standard modules cleanly (Mutual Exclusion)');

// Test 5: dockMasterPlayBtn in Suite View strictly controls Suite modules and never Gamma
document.getElementById('viewTherapySuite');
currentAppViewId = 'viewTherapySuite';
const dockPlayBtn = document.getElementById('dockMasterPlayBtn');
dockPlayBtn.dispatchEvent('click'); // Stop
assert.strictEqual(window.gamma40.session.isRunning, false, 'Gamma stopped by master play btn');

// Now click Start Therapy in Suite view
dockPlayBtn.dispatchEvent('click'); // Start in Suite view
assert.strictEqual(window.gamma40.session.isRunning, false, 'Gamma was NOT started when starting therapy from Suite view');
assert.strictEqual(toggleNoise.checked, true, 'Suite therapy module (Noise) started');
console.log('✓ PASS: dockMasterPlayBtn in Suite view starts standard modules and NEVER Gamma');

console.log('\nALL DOCK CHIPS & GAMMA FLOW TESTS PASSED 100%!');
