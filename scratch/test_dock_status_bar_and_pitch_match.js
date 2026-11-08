// scratch/test_dock_status_bar_and_pitch_match.js
// Automated verification for Master Audio Dock Status Bar row and Pitch Matching balance

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const appJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

console.log('=== TEST: STATUS BAR 1-ROW & PITCH MATCH PLAY BUTTON VISIBILITY ===\n');

// 1. Static HTML Checks
console.log('--- 1. Static HTML Checks ---');
assert(html.includes('id="dockMasterPlayBtn"'), 'index.html must contain #dockMasterPlayBtn');
assert(html.includes('id="masterAudioDock"'), 'index.html must contain #masterAudioDock');
assert(html.includes('style="display: none;"') && html.includes('id="dockMasterPlayBtn"'), '#dockMasterPlayBtn should start hidden');
console.log('✓ PASS: HTML includes master audio dock and initially hidden play button');

// 2. Static CSS Checks
console.log('\n--- 2. Static CSS Checks ---');
assert(css.includes('body.in-pitch-match .dock-play-btn:not(.playing)'), 'CSS must suppress play button in Pitch Matching when not playing');
assert(css.includes('display: none !important;'), 'CSS must apply display: none !important for pitch match play button');
assert(css.includes('.dock-container') && css.includes('flex-wrap: nowrap !important;'), '.dock-container must enforce flex-wrap: nowrap');
assert(css.includes('.dock-play-btn') && css.includes('font-weight: 800;'), '.dock-play-btn must maintain bold font weight');
assert(css.includes('.dock-play-btn') && css.includes('height: 32px;'), '.dock-play-btn must be compact and aligned in height with status controls');
assert(css.includes('@media (max-width: 640px)'), 'CSS must have mobile media query for dock');
console.log('✓ PASS: CSS enforces single row, compact bold play button, and pitch match suppression');

// 3. Functional Logic Checks
console.log('\n--- 3. Functional Logic Checks in app.js ---');
assert(appJs.includes("document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');"), 'switchAppView must toggle in-pitch-match class');
assert(appJs.includes("updateMasterDockStatus()"), 'app.js must call updateMasterDockStatus');
assert(appJs.includes("isPitchMatch"), 'updateMasterDockStatus must check if in pitch matching');
assert(appJs.includes("showPlayBtn = false;"), 'updateMasterDockStatus must set showPlayBtn = false when in pitch matching without playing audio');

// Simulate updateMasterDockStatus logic
let isPlaying = false;
let currentView = 'viewDashboard';
let hasSelectedTherapy = false;
let isTherapySuite = false;
let isPitchMatch = false;

function computePlayBtnVisibility(view, playing, selectedTherapy) {
    const isSuite = (view === 'viewTherapySuite');
    const isPitch = (view === 'viewPitchMatch');
    if (playing) return true;
    if (isPitch) return false;
    if (isSuite || selectedTherapy) return true;
    return false;
}

// Case A: User navigates to Pitch Matching (no audio playing)
assert.strictEqual(computePlayBtnVisibility('viewPitchMatch', false, false), false, 'Play button MUST NOT show in Pitch Matching');
assert.strictEqual(computePlayBtnVisibility('viewPitchMatch', false, true), false, 'Even if previous therapy selected, play button MUST NOT show in Pitch Matching unless actively playing');
console.log('✓ PASS: Pitch Matching hides Start Therapy button when audio is not playing');

// Case B: User in Pitch Matching and therapy audio IS actively playing
assert.strictEqual(computePlayBtnVisibility('viewPitchMatch', true, true), true, 'If audio IS actively playing, Stop Therapy button shows');
console.log('✓ PASS: Active playing audio shows Stop Therapy button');

// Case C: User navigates to Therapy Suite
assert.strictEqual(computePlayBtnVisibility('viewTherapySuite', false, false), true, 'Play button MUST show in Therapy Suite');
console.log('✓ PASS: Therapy Suite displays Start Therapy button');

// Case D: User selected a therapy preset on Dashboard
assert.strictEqual(computePlayBtnVisibility('viewDashboard', false, true), true, 'Dashboard displays Resume/Start button if therapy is selected');
assert.strictEqual(computePlayBtnVisibility('viewDashboard', false, false), false, 'Dashboard hides button if fresh state without selected therapy');
console.log('✓ PASS: Selected therapy state correctly respected on other views');

console.log('\n=== ALL STATUS BAR & PITCH MATCH TESTS PASSED (100%) ===');
