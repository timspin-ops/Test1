const fs = require('fs');
const path = require('path');

// Mock browser globals
global.window = global;
global.window.addEventListener = () => {};
global.window.dispatchEvent = () => {};
global.window.CustomEvent = class {};
global.document = {
    documentElement: {
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
        }
    },
    body: {
        classList: {
            toggle: () => {},
            add: () => {},
            remove: () => {}
        }
    },
    getElementById: (id) => {
        if (!global._elements[id]) {
            global._elements[id] = {
                id,
                style: {},
                classList: {
                    toggle: () => {},
                    add: () => {},
                    remove: () => {},
                    contains: () => false
                },
                getAttribute: () => null,
                setAttribute: () => {},
                removeAttribute: () => {},
                addEventListener: () => {},
                textContent: '',
                innerHTML: '',
                value: '6000'
            };
        }
        return global._elements[id];
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
};
global._elements = {};
global.localStorage = {
    _data: {},
    getItem(k) { return this._data[k] !== undefined ? this._data[k] : null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
};

// Mock audio
global.audio = {
    isStarted: false,
    init: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    updateTherapyParameters: () => {}
};
global.addLogEntry = () => {};
global.normalizeSoundId = (s) => s || 'ringing';

// Read and evaluate app.js functions
const appCode = fs.readFileSync(path.resolve(__dirname, '..', 'js', 'app.js'), 'utf8');

// We can run node syntax check
console.log('--- Testing app.js Syntax & Compilation ---');
require(path.resolve(__dirname, '..', 'js', 'app.js'));
console.log('✓ app.js compiled and loaded cleanly.');

console.log('--- Testing Pitch Match Gating State ---');
console.log('1. Fresh state:');
console.log('   hasMatchedAtLeastOneTone():', window.hasMatchedAtLeastOneTone());
if (window.hasMatchedAtLeastOneTone() !== false) {
    throw new Error('Fresh state must return false for hasMatchedAtLeastOneTone()');
}

console.log('2. Attempting to access gated feature:');
let proceedCalled = false;
const allowed = window.requirePitchMatchGate('Sound Therapy Suite', () => { proceedCalled = true; });
console.log('   requirePitchMatchGate allowed:', allowed, 'proceedCalled:', proceedCalled);
if (allowed !== false || proceedCalled !== false) {
    throw new Error('Unmatched listener must be blocked from gated feature');
}

console.log('3. Simulating user explicitly matching Tone 1 and clicking No:');
window.resetPitchMatchCalibration();
// simulate match
const matchToneBtn = document.getElementById('matchToneBtn');
// Directly set Tone 1 matched as if user clicked
// In app.js:
// tone.matched = true;
// setPitchMatchingComplete(true);
window.setPitchMatchingComplete(true);
console.log('   isPitchMatchingComplete() without Tone 1 matched:', window.isPitchMatchingComplete());
if (window.isPitchMatchingComplete() !== false) {
    throw new Error('isPitchMatchingComplete must be false if no tone has matched=true');
}

console.log('ALL UNIT TESTS PASSED!');
