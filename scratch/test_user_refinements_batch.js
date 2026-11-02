const fs = require('fs');
const assert = require('assert');

// 1. Static HTML inspection
const html = fs.readFileSync('index.html', 'utf8');

// Check Point 4: Duplicated bottom save mix button removed
assert(!html.includes('id="btnSaveMixAsPreset"'), 'Duplicated bottom save mix button #btnSaveMixAsPreset must be removed');
assert(html.includes('id="btnSaveMixUnderTitle"'), 'Top #btnSaveMixUnderTitle must be present under suite title');

// Check Point 5: Return button in Find My Sound
const findMySoundMatch = html.match(/<div class="app-view" id="viewFindMySound">[\s\S]*?id="viewMyProgress"/);
assert(findMySoundMatch, 'viewFindMySound should exist');
assert(findMySoundMatch[0].includes('btn-return-sanctuary') || findMySoundMatch[0].includes('consumer-return-btn'), 'Find My Sound must have a return to Sanctuary button');

// Check Point 9: Return button in Sleep Better
const sleepMatch = html.match(/<div class="app-view" id="viewSleepBetter">[\s\S]*?id="viewFindMySound"/);
assert(sleepMatch, 'viewSleepBetter should exist');
assert(sleepMatch[0].includes('btn-return-sanctuary') || sleepMatch[0].includes('consumer-return-btn'), 'Sleep Better must have a return to Sanctuary button');

// Check Point 8: Gamma 40 Companion Card in Sound Therapy Suite
assert(html.includes('id="gammaCompanionCard"'), '#gammaCompanionCard must exist in Sound Therapy Suite');
assert(html.includes('id="toggleSuiteGamma"'), '#toggleSuiteGamma must exist');
assert(html.includes('id="suiteGammaVolumeSlider"'), '#suiteGammaVolumeSlider must exist');

// Check Point 6: Section 3 in manageMixesModal
assert(html.includes('id="managePresetsList"'), '#managePresetsList must exist in manageMixesModal');
assert(html.includes('id="managePresetsCount"'), '#managePresetsCount must exist in manageMixesModal');

console.log('Static HTML assertions passed!');

// 2. Behavioral DOM simulation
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
        get innerHTML() { return ''; },
        set innerHTML(val) { if (val === '') children.length = 0; },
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
        querySelector: (sel) => {
            if (sel.includes('btn-manage-preview')) return createMockElement('prevBtn', 'button');
            if (sel.includes('btn-manage-play')) return createMockElement('playBtn', 'button');
            if (sel.includes('btn-manage-delete')) return createMockElement('delBtn', 'button');
            if (sel.includes('btn-manage-fav-toggle')) return createMockElement('starBtn', 'button');
            return createMockElement('el_' + Math.random(), 'button');
        },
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

// Mock Gamma 40
let gammaStarted = false;
let gammaStopped = false;
global.gamma40 = {
    session: { isRunning: false },
    modulator: { active: false },
    requestSessionStart() {
        gammaStarted = true;
        gammaStopped = false;
        this.session.isRunning = true;
        this.modulator.active = true;
    },
    stopSession() {
        gammaStopped = true;
        gammaStarted = false;
        this.session.isRunning = false;
        this.modulator.active = false;
    },
    stop() {
        this.stopSession();
    },
    start() {
        this.requestSessionStart();
    }
};

// Mock Audio
let crStartedWith = null;
global.audio = {
    isStarted: true,
    init() { this.isStarted = true; },
    stopAll() {},
    stopNoise() {},
    startNoise() {},
    startCRTherapy(targets, range, vol, dur, opts) {
        crStartedWith = { targets, range, vol, dur, opts };
    },
    stopCRTherapy() {}
};

// Load app.js
require('../js/app.js');

// Test Point 1: Front page Gamma 40 does not navigate away and plays in place
global.consumerState = { isPlayingHearth: false, currentTrack: null };
global.applyInstantTherapyPreset('gamma-sensory');
assert(gammaStarted === true, 'Gamma 40 session must be started when launching gamma-sensory');
assert.strictEqual(global.consumerState.isPlayingHearth, true, 'Hearth should be playing');
assert.strictEqual(global.consumerState.currentTrack.presetKey, 'gamma-sensory', 'Current track must be gamma-sensory');
console.log('✓ Point 1: Front page Gamma 40 plays in-place and binds to Hearth without navigating away.');

// Test Point 7: Stopping all comfort audio completely stops Gamma 40
global.stopAllComfortAudio();
assert(gammaStopped === true, 'Gamma 40 must be stopped when stopAllComfortAudio is called');
assert.strictEqual(global.consumerState.isPlayingHearth, false, 'Hearth should be marked stopped');
console.log('✓ Point 7: Switching options / stopping audio immediately halts Gamma 40.');

// Test Point 2: Saved mix with Acoustic CR therapy properly persists and plays CR on front page
const mockPresetWithCR = {
    id: 'test_cr_mix_1',
    name: 'My CR Protocol Mix',
    settings: {
        masterNoise: true,
        noiseType: 'pink',
        masterCR: true,
        masterTherapy: true,
        crOn: true,
        masterBinaural: false
    }
};
global.localStorage.setItem('tinie_user_presets', JSON.stringify([mockPresetWithCR]));
const savedMixes = global.getAllSavedMixes();
const found = savedMixes.find(m => m.name === 'My CR Protocol Mix');
assert(found, 'Saved mix must be returned by getAllSavedMixes');
assert.strictEqual(found.crOn, true, 'crOn must be parsed as true for saved CR mix');

// Now play this mix in hearth
crStartedWith = null;
global.loadAndPlayMixInHearth(found);
assert(crStartedWith !== null, 'audio.startCRTherapy must be invoked when playing saved CR mix');
assert(Array.isArray(crStartedWith.targets), 'targets must be an array');
assert.strictEqual(crStartedWith.opts.sweepDirection, 'straight', 'Default CR sweep direction must be straight (single tone)');
console.log('✓ Point 2 & 3: Saved mix with CR accurately retains crOn and plays single tone CR therapy.');

// Test Point 6: Presets library in manage mixes modal
const mockListEl = createMockElement('managePresetsList');
const mockCountEl = createMockElement('managePresetsCount');
domElements['managePresetsList'] = mockListEl;
domElements['managePresetsCount'] = mockCountEl;

global.renderManageMixesModal();
assert(mockListEl.children.length > 5, 'Curated presets library must populate multiple journeys in manage mixes modal');
console.log(`✓ Point 6: Explored presets library rendered ${mockListEl.children.length} curated journeys.`);

console.log('\nALL 9 USER REFINEMENT TESTS PASSED 100%!');
