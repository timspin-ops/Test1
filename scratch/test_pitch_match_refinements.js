const fs = require('fs');
const assert = require('assert');

console.log('Testing Pitch Matching Refinements, Seamless Multi-Tone Editing & CR Therapy Startup...');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const audioJs = fs.readFileSync('js/audio-engine.js', 'utf8');

// 1. "Hear All Tones" kept, "Play All Tones Together" removed
assert(html.includes('id="btnEnsembleModeToggle"'), 'index.html must include #btnEnsembleModeToggle');
assert(!html.includes('id="btnPlayAllMatchedTones"'), 'index.html must NOT contain #btnPlayAllMatchedTones button');
assert(html.includes('Hear All Tones'), 'index.html must label Hear All Tones');
console.log('PASS: "Hear All Tones" retained and redundant "Play All Tones Together" button removed');

// 2. Octave Confusion Check merged onto same row with Hear All Tones, super minimal
const auxIdx = html.indexOf('class="pitch-aux-strip"');
assert(auxIdx > -1, 'index.html must define .pitch-aux-strip');
assert(html.includes('class="octave-check-inline"'), 'index.html must define .octave-check-inline');
assert(html.includes('id="btnOctaveDown" class="octave-btn-mini"'), 'index.html must include .octave-btn-mini for ½×');
assert(html.includes('id="btnOctaveCurrent" class="octave-btn-mini active"'), 'index.html must include .octave-btn-mini for 1×');
assert(html.includes('id="btnOctaveUp" class="octave-btn-mini"'), 'index.html must include .octave-btn-mini for 2×');
assert(css.includes('.pitch-aux-strip'), 'style.css must style .pitch-aux-strip');
assert(css.includes('.octave-btn-mini'), 'style.css must style .octave-btn-mini');
console.log('PASS: Octave confusion check is merged into the same compact single row with Hear All Tones');

// 3. Visible Multi-Tone Tabs directly in the Pitch Matching fine-tuner
assert(html.includes('class="pitch-tone-selector-tabs"'), 'index.html must include visible .pitch-tone-selector-tabs');
assert(html.includes('id="tabTone0" class="pitch-tone-tab active"'), 'index.html must have #tabTone0 visible');
assert(html.includes('id="tabTone1" class="pitch-tone-tab'), 'index.html must have #tabTone1 visible');
assert(html.includes('id="tabTone2" class="pitch-tone-tab'), 'index.html must have #tabTone2 visible');
assert(!html.includes('<button type="button" id="tabTone0"><span id="tabToneBadge0">1</span>'), 'Legacy hidden tabTone buttons must be removed');
console.log('PASS: Multi-Tone Selector tabs (Tone 1, 2, 3) are visible and prominent in Pitch Matching');

// 4. Updating matched tones without kicking user out & seamless multi-tone editing
assert(appJs.includes('showQuickFavToast(`✓ ${tone.label} Updated`'), 'app.js must show update toast without navigating home on update');
assert(appJs.includes('showMatchButton(`✓ Update ${tone.label}`)'), 'app.js must maintain update button label');
assert(html.includes('id="btnDonePitchMatch"'), 'index.html must include #btnDonePitchMatch');
console.log('PASS: Updating matched tones updates pitch in place with toast feedback and does not force user out');

// 5. CR Therapy startup check: No entitlement override unchecking masterTherapyToggle
assert(!appJs.includes('crToggleEl.checked = false;'), 'app.js must NOT forcefully uncheck masterTherapyToggle');
assert(appJs.includes('const masterTherapyChecked = Boolean(crToggle && crToggle.checked);'), 'app.js must evaluate masterTherapyChecked directly without isPro gating');
console.log('PASS: Acoustic CR Therapy starts cleanly and is not muted or disabled');

// 6. Next Steps after clicking N (Pitch Matching Complete Modal): Relief Journeys & Therapy Suite
assert(html.includes('data-target-view="viewInstantRelief"'), 'Complete modal must have Relief Journeys target');
assert(html.includes('data-target-view="viewTherapySuite"'), 'Complete modal must have Therapy Suite target');
assert(!html.includes('data-journey-tab="wakey"'), 'Legacy wakey tab target removed from completion modal');
assert(!html.includes('data-journey-tab="bedtime"'), 'Legacy bedtime tab target removed from completion modal');
console.log('PASS: Next Steps offers Relief Journeys (unified) or Therapy Suite');

console.log('\n✓ ALL PITCH MATCHING & CR THERAPY REFINEMENT TESTS PASSED!');
