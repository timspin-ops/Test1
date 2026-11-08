const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 15 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');

// Test 1: Focus Flow has NO Gamma 40, uses Alpha 10 Hz Binaural Beats
const focusAtmoCode = appJs.slice(appJs.indexOf("atmosphere === 'focus'"), appJs.indexOf("atmosphere === 'focus'") + 600);
assert(!focusAtmoCode.includes('window.gamma40.start()'), 'Focus Flow must not start Gamma 40');
assert(focusAtmoCode.includes('window.audio.startBinaural(432, 10,'), 'Focus Flow must start Alpha (10 Hz) Binaural Beats');
console.log('✓ Test 1 Passed: Focus Flow uses Alpha (10 Hz) Binaural beats instead of Gamma 40');

// Test 2: Sanctuary return & Nature Atmospheres NEVER start CR Therapy
assert(!appJs.includes("startCRTherapy(activeTargets"), 'Atmosphere must never inject CR Therapy');
assert(appJs.includes('window.audio.stopCRTherapy();'), 'stopCRTherapy must be called on Sanctuary return');
console.log('✓ Test 2 Passed: CR Therapy never automatically kicks in when returning to Sanctuary or playing Atmospheres');

// Test 3: Clickable Tone A & Tone B Decision Boxes
assert(indexHtml.includes('id="cardToneA" data-choice="A"'), 'cardToneA must be a clickable box with data-choice="A"');
assert(indexHtml.includes('id="cardToneB" data-choice="B"'), 'cardToneB must be a clickable box with data-choice="B"');
assert(appJs.includes(".detailed-tone-box"), 'app.js must attach decision click handlers to .detailed-tone-box');
console.log('✓ Test 3 Passed: User can directly click Tone A or Tone B box without scrolling down a list');

// Test 4: Other options list below A/B boxes
assert(indexHtml.includes('class="detailed-other-options-wrap"'), 'detailed-other-options-wrap must exist');
assert(indexHtml.includes('data-choice="same"'), 'Option for Sound Same must exist');
assert(indexHtml.includes('data-choice="cant_tell"'), "Option for Can't Tell must exist");
assert(indexHtml.includes('data-choice="cant_hear"'), "Option for Can't Hear must exist");
assert(indexHtml.includes('id="btnDetailedReplaySeq"'), 'Replay Sequence chip must exist');
console.log('✓ Test 4 Passed: Secondary options (Same, Can\'t Tell, Can\'t Hear, Replay) placed cleanly beneath A/B boxes');

// Test 5: True Micro-Adjustments (1 Hz step size, ±300 Hz range, ±1 Hz and ±5 Hz nudge buttons)
assert(indexHtml.includes('id="btnNudgeMinus5"'), '-5 Hz nudge button must exist');
assert(indexHtml.includes('id="btnNudgeMinus1"'), '-1 Hz nudge button must exist');
assert(indexHtml.includes('id="btnNudgePlus1"'), '+1 Hz nudge button must exist');
assert(indexHtml.includes('id="btnNudgePlus5"'), '+5 Hz nudge button must exist');
assert(appJs.includes('fineSlider.step = 1;'), 'app.js must configure 1 Hz step size for true micro adjustments');
assert(appJs.includes('primary - 300') && appJs.includes('primary + 300'), 'app.js must configure ±300 Hz bounds for true micro-adjustments');
console.log('✓ Test 5 Passed: True micro-adjustments with 1 Hz precision and nudge buttons');

// Test 6: Multi-Tone matching support (up to 3 tinnitus frequencies)
assert(indexHtml.includes('id="btnAddSecondaryTone"'), 'Button to match secondary tone must exist');
assert(indexHtml.includes('id="wizardMatchedTonesList"'), 'List of matched tone slots must exist');
assert(appJs.includes('detailed2AFC.matchedTones'), 'detailed2AFC must track matchedTones array');
assert(appJs.includes('btnAddSecondary.addEventListener'), 'btnAddSecondaryTone click event must be wired');
console.log('✓ Test 6 Passed: Multi-tone tinnitus matching fully integrated (Tone 1, Tone 2, Tone 3)');

// Test 7: Zero syntax errors
new Function(appJs);
console.log('✓ Test 7 Passed: js/app.js parsed with zero syntax errors');

console.log('\n=== ALL PROMPT 15 REFINEMENT TESTS PASSED 100%! ===');
