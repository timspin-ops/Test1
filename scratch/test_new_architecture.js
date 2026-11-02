const fs = require('fs');

console.log('--- Testing New Architecture & UX Components ---');

const html = fs.readFileSync('index.html', 'utf8');

function assert(condition, message) {
    if (!condition) {
        console.error('FAIL:', message);
        process.exit(1);
    } else {
        console.log('PASS:', message);
    }
}

// 1. Static HTML Assertions
assert(html.includes('id="iosTabBar"'), 'iOS Tab Bar exists in index.html');
assert(html.includes('id="btnTabToday"'), 'Tab Today exists');
assert(html.includes('id="btnTabSoundLab"'), 'Tab Sound Lab exists');
assert(html.includes('id="btnTabMySound"'), 'Tab My Sound exists');
assert(html.includes('id="btnTabJournal"'), 'Tab Journal exists');

assert(html.includes('id="guidedMatchingModal"'), 'Guided Matching Modal exists');
assert(html.includes('id="guidedStage1"'), 'Guided Stage 1 exists');
assert(html.includes('id="guidedStage2"'), 'Guided Stage 2 exists');
assert(html.includes('id="guidedStage3"'), 'Guided Stage 3 exists');
assert(html.includes('id="guidedStage4"'), 'Guided Stage 4 exists');
assert(html.includes('id="btnApplyGuidedProfile"'), 'Apply Guided Profile CTA exists');
assert(html.includes('id="btnOpenClassicPitchLab"'), 'Open Classic Pitch Lab CTA exists');

assert(html.includes('id="onboardingReliefModal"'), 'Onboarding Modal exists');
assert(html.includes('id="onboardingStep1"'), 'Onboarding Step 1 exists');
assert(html.includes('id="onboardingStep2"'), 'Onboarding Step 2 exists');
assert(html.includes('id="onboardingStep3"'), 'Onboarding Step 3 exists');

assert(html.includes('id="cardGuidedMatchEntry"'), 'Dashboard Guided Match Entry card exists');
assert(html.includes('id="btnSwitchToGuidedMatch"'), 'Pitch Match view switch button exists');

// 2. Regulatory copy check on Paywall
const proIdx = html.indexOf('id="tinieProModal"');
const proEnd = html.indexOf('id="modalSaveCustomPreset"');
const proModalHtml = html.substring(proIdx, proEnd);
assert(!proModalHtml.includes('Acoustic CR Neuromodulation'), 'Clinical neuromodulation term removed from paywall');
assert(proModalHtml.includes('Rhythmic Tone Clusters (Acoustic CR)'), 'Wellness-oriented Acoustic CR phrasing present in paywall');

// 3. Lightweight Mock Environment to test app.js additions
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
        value: '6000',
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
                document.getElementById('btnTabToday'),
                document.getElementById('btnTabSoundLab'),
                document.getElementById('btnTabMySound'),
                document.getElementById('btnTabJournal')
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
global.audio = {
    isStarted: true,
    ensureRunning: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    startNoise: () => {},
    stopNoise: () => {},
    updateNotchFrequencies: () => {}
};

const appCode = fs.readFileSync('js/app.js', 'utf8');
eval(appCode);

assert(typeof global.openGuidedMatchingModal === 'function', 'openGuidedMatchingModal function exists');
assert(typeof global.closeGuidedMatchingModal === 'function', 'closeGuidedMatchingModal function exists');
assert(typeof global.applyGuidedProfile === 'function', 'applyGuidedProfile function exists');
assert(typeof global.updateIOSTabBarActiveState === 'function', 'updateIOSTabBarActiveState function exists');

// Test Tab Bar state switching
global.updateIOSTabBarActiveState('viewDashboard');
assert(document.getElementById('btnTabToday').classList.contains('active'), 'Today tab active on viewDashboard');

global.updateIOSTabBarActiveState('viewTherapySuite');
assert(document.getElementById('btnTabSoundLab').classList.contains('active'), 'Sound Lab tab active on viewTherapySuite');

global.updateIOSTabBarActiveState('viewPitchMatch');
assert(document.getElementById('btnTabMySound').classList.contains('active'), 'My Sound tab active on viewPitchMatch');

global.updateIOSTabBarActiveState('viewAssessment');
assert(document.getElementById('btnTabJournal').classList.contains('active'), 'Journal tab active on viewAssessment');

// Test Guided Matching flow
global.openGuidedMatchingModal();
const modal = document.getElementById('guidedMatchingModal');
assert(!modal.hasAttribute('hidden'), 'Guided Match modal is visible when opened');

// Test applyGuidedProfile
global.guidedState.tunedFreq = 7200;
global.guidedState.texture = 'ringing';
global.guidedState.layerChoice = 'harmonic';
global.applyGuidedProfile();

assert(global.toneSlots[0].frequency === 7200, 'Tone slot 0 frequency updated to 7200 Hz');
assert(global.toneSlots[0].matched === true, 'Tone slot 0 marked as matched');
assert(global.toneSlots[1].matched === true, 'Tone slot 1 configured for harmonic layer');
assert(global.toneSlots[1].frequency === 14400, 'Tone slot 1 octave harmonic set to 14400 Hz (2f)');
assert(modal.hasAttribute('hidden'), 'Guided Match modal closed after applying profile');

console.log('\nALL NEW ARCHITECTURE & UX VERIFICATIONS PASSED 100%!');
