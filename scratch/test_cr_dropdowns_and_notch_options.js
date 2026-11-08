const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('=== TEST: CR DROPDOWNS, CLINICAL DEFAULTS & NOTCH PLACEMENT (INSIDE / OUTSIDE) ===\n');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const audioJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'audio-engine.js'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

// 1. HTML Verification
console.log('--- Checking HTML Structure & Dropdowns ---');
assert(html.includes('id="therapyRange" class="attribute-select cr-dropdown-select"'), 'therapyRange must be cr-dropdown-select');
assert(html.includes('id="crSweepDirection" class="attribute-select cr-dropdown-select"'), 'crSweepDirection must be cr-dropdown-select');
assert(html.includes('id="crDurationPreset" class="attribute-select cr-dropdown-select"'), 'crDurationPreset must be cr-dropdown-select');
assert(html.includes('id="crNotchPlacement" class="attribute-select cr-dropdown-select"'), 'crNotchPlacement must be cr-dropdown-select');
assert(html.includes('id="crVoiceCount" class="attribute-select cr-dropdown-select"'), 'crVoiceCount must be cr-dropdown-select');

// Clinical Defaults
assert(html.includes('<option value="straight" selected>Straight Tone (Steady · Clinical Std)</option>'), 'Default pitch movement must be Straight Tone');
assert(html.includes('<option value="fixed-2.0" selected>2.0s Fixed (Clinical Standard)</option>'), 'Default duration must be 2.0s Fixed');
assert(html.includes('<option value="outside" selected>Outside Notch (Flanking Skirts · Clinical Std)</option>'), 'Default notch relationship must be Outside Notch');
assert(html.includes('<option value="1" selected>1 tone at a time (Clinical Standard)</option>'), 'Default simultaneous voices must be 1 tone');
assert(html.includes('<option value="0.5" selected>1/2 Octave (Clinical Standard · Tass Model)</option>'), 'Default stimulation range must be 1/2 Octave');

// Inside & Ignore notch options present
assert(html.includes('<option value="inside">Inside Notch (Notched Pitch Center)</option>'), 'Inside notch option must be present');
assert(html.includes('<option value="ignore">Ignore Notch (Full Octave Range)</option>'), 'Ignore notch option must be present');

console.log('PASS: All 5 CR controls are clean dropdowns with exact clinical standard defaults');

// 2. CSS Verification
console.log('\n--- Checking CSS Styling ---');
assert(css.includes('.cr-advanced-dropdowns-grid'), 'style.css must define .cr-advanced-dropdowns-grid');
assert(css.includes('.cr-control-cell'), 'style.css must define .cr-control-cell');
assert(css.includes('.cr-dropdown-select'), 'style.css must define .cr-dropdown-select');
assert(css.includes('.cr-control-group'), 'style.css must define .cr-control-group');
console.log('PASS: Compact 2x2 grid and sleek dropdown CSS defined cleanly');

// 3. Audio Engine Mathematical Behavior of Notch Placement
console.log('\n--- Checking Audio Engine Notch Placement Math ---');
class MockAudioContext {
    constructor() {
        this.currentTime = 0;
        this.sampleRate = 48000;
    }
    createOscillator() { return { frequency: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {}, disconnect: () => {} }; }
    createGain() { return { gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, cancelScheduledValues: () => {}, setTargetAtTime: () => {} }, connect: () => {}, disconnect: () => {} }; }
    createStereoPanner() { return { pan: { setValueAtTime: () => {} }, connect: () => {}, disconnect: () => {} }; }
}
class MockAudio {
    constructor() { this.paused = true; this.volume = 1; }
    play() { return Promise.resolve(); }
    pause() {}
}
const sandbox = {
    window: {},
    document: { getElementById: () => ({ innerText: '', textContent: '', value: '' }), querySelector: () => null, querySelectorAll: () => [] },
    Audio: MockAudio,
    AudioContext: MockAudioContext,
    webkitAudioContext: MockAudioContext,
    setTimeout: (fn) => setTimeout(fn, 10),
    clearTimeout: (id) => clearTimeout(id),
    triggerBimodalHaptic: () => {},
    console
};
const fn = new Function('window', 'document', 'Audio', 'AudioContext', 'webkitAudioContext', 'setTimeout', 'clearTimeout', 'triggerBimodalHaptic', 'console', `${audioJs}; return TinnitusAudioEngine;`);
const AudioEngine = fn(sandbox.window, sandbox.document, sandbox.Audio, sandbox.AudioContext, sandbox.webkitAudioContext, sandbox.setTimeout, sandbox.clearTimeout, sandbox.triggerBimodalHaptic, sandbox.console);

const engine = new AudioEngine();
const target = 4000;
const notchOctaves = 0.1667;
const notchRatio = Math.pow(2, notchOctaves / 2);
const notchLower = target / notchRatio; // ~3776.7 Hz
const notchUpper = target * notchRatio; // ~4236.5 Hz

// A: Outside notch (Default)
const boundsOutsideLower = engine.computeCRFlankBounds(target, false, 0.5, notchOctaves, [target], 'outside');
const boundsOutsideUpper = engine.computeCRFlankBounds(target, true, 0.5, notchOctaves, [target], 'outside');

assert(boundsOutsideLower.innerFreq <= notchLower + 0.1, 'Outside lower flank innerFreq must be at or below notch lower edge');
assert(boundsOutsideLower.outerFreq < boundsOutsideLower.innerFreq, 'Outside lower flank outerFreq must be lower than innerFreq');
assert(boundsOutsideUpper.innerFreq >= notchUpper - 0.1, 'Outside upper flank innerFreq must be at or above notch upper edge');
assert(boundsOutsideUpper.outerFreq > boundsOutsideUpper.innerFreq, 'Outside upper flank outerFreq must be higher than innerFreq');
console.log(`PASS: Outside Notch correctly flanks outside [${notchLower.toFixed(1)} Hz, ${notchUpper.toFixed(1)} Hz]`);

// B: Inside notch
const boundsInsideLower = engine.computeCRFlankBounds(target, false, 0.5, notchOctaves, [target], 'inside');
const boundsInsideUpper = engine.computeCRFlankBounds(target, true, 0.5, notchOctaves, [target], 'inside');

assert(boundsInsideLower.outerFreq >= notchLower - 0.1, 'Inside lower flank must stay within notch lower edge');
assert(boundsInsideLower.innerFreq <= target, 'Inside lower flank must approach target pitch');
assert(boundsInsideUpper.outerFreq <= notchUpper + 0.1, 'Inside upper flank must stay within notch upper edge');
assert(boundsInsideUpper.innerFreq >= target, 'Inside upper flank must approach target pitch');
console.log(`PASS: Inside Notch correctly confines stimulation inside [${notchLower.toFixed(1)} Hz, ${notchUpper.toFixed(1)} Hz]`);

// C: Ignore notch
const boundsIgnoreLower = engine.computeCRFlankBounds(target, false, 0.5, notchOctaves, [target], 'ignore');
assert(boundsIgnoreLower.innerFreq > notchLower, 'Ignore notch ignores notch boundary');
console.log('PASS: Ignore Notch bypasses notch filter barrier');

// D: Straight Tone Trajectory
const straightEndpoints = engine.computeCRSweepEndpoints(boundsOutsideLower.innerFreq, boundsOutsideLower.outerFreq, 'straight');
assert(Math.abs(straightEndpoints.startFreq - straightEndpoints.endFreq) < 0.0001, 'Straight tone must have identical start and end frequencies');
console.log('PASS: Straight tone produces steady frequency with zero sweep');

// 4. App.js Setting Info & Session Management
console.log('\n--- Checking App.js Setting Info & Session Persistence ---');
assert(appJs.includes('crNotchPlacement: {'), 'SETTING_INFO_DICTIONARY must contain crNotchPlacement');
assert(appJs.includes('crNotchPlacement: document.getElementById(\'crNotchPlacement\')?.value,'), 'saveSessionState must persist crNotchPlacement');
assert(appJs.includes('if (crNotchPlace && therapy.crNotchPlacement)'), 'loadSessionState must restore crNotchPlacement');
console.log('PASS: crNotchPlacement fully documented in info modal and preserved across app sessions');

console.log('\n✓ ALL TESTS PASSED SUCCESSFULLY!');
