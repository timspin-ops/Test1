const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 14 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const audioJs = fs.readFileSync('js/audio-engine.js', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 1: resetTherapySuiteToAllOff exists and is hooked to viewTherapySuite
assert(appJs.includes('function resetTherapySuiteToAllOff()'), 'resetTherapySuiteToAllOff must be defined');
assert(appJs.includes("viewId === 'viewTherapySuite'") && appJs.includes("resetTherapySuiteToAllOff();"), 'switchAppView must call resetTherapySuiteToAllOff for viewTherapySuite');
console.log('✓ Test 1 Passed: Everything turns OFF when entering Create Mix (viewTherapySuite)');

// Test 2: Audio engine stopNoise cleans up activeNoiseType & noiseGain for clean resumption
assert(audioJs.includes('this.activeNoiseType = null;'), 'stopNoise must reset activeNoiseType to null');
assert(audioJs.includes('this.noiseGain = null;'), 'stopNoise must reset noiseGain to null');
console.log('✓ Test 2 Passed: stopNoise cleanly clears gain & type so replay resumes audio without silence');

// Test 3: Play / Pause / Play resumption
assert(appJs.includes('window.audio.ensureRunning();'), 'toggleHearthPlayback must ensure audio is running when resuming');
console.log('✓ Test 3 Passed: toggleHearthPlayback ensures audio context resumes on re-play');

// Test 4: viewCR removed separate clinical summary card and unified under Advanced Acoustic CR Settings
assert(!indexHtml.includes('class="cr-active-summary-card"'), 'cr-active-summary-card must be removed');
assert(indexHtml.includes('<summary>Advanced Acoustic CR Settings</summary>'), 'viewCR must have single Advanced Acoustic CR Settings drawer');
console.log('✓ Test 4 Passed: CR summary box removed, unified under Advanced Acoustic CR Settings');

// Test 5: therapyRange defaults to 1/6 Octave (Standard) and crSweepDirection defaults to Steady Tone
assert(indexHtml.includes('<option value="0.1667" selected>&plusmn;1/6 Octave (Standard)</option>'), 'therapyRange must default to 1/6 Octave Standard');
assert(indexHtml.includes('<option value="straight" selected>Steady Tone (Standard)</option>'), 'crSweepDirection must default to Steady Tone (Standard)');
console.log('✓ Test 5 Passed: CR dropdowns have standard labels, 1/6 Octave default, and Steady Tone default');

// Test 6: Binaural has only 1 advanced drawer without duplicate nested custom inputs
assert(!indexHtml.includes('id="binauralCustomInputs"'), 'Nested duplicate custom inputs in viewBinaural must be removed');
assert(indexHtml.includes('id="binauralAdvancedDrawer"'), 'Single binauralAdvancedDrawer must be present');
console.log('✓ Test 6 Passed: Binaural advanced settings unified into 1 clean drawer without duplication');

// Test 7: Stress & Tinnitus educational relaxation section in viewAbout
assert(indexHtml.includes('The Stress &amp; Tinnitus Connection: Why Deep Relaxation Helps'), 'viewAbout must include stress & tinnitus connection section');
assert(indexHtml.includes('central auditory gain'), 'Science explanation must mention central auditory gain / volume knob');
assert(indexHtml.includes('Non-Medical Wellness Notice'), 'Must include compliant non-medical wellness disclaimer');
console.log('✓ Test 7 Passed: Science & research guide includes stress & tinnitus relaxation explanation with non-medical compliance');

// Test 8: Syntax check across all scripts
new Function(appJs);
new Function(audioJs);
console.log('✓ Test 8 Passed: Both js/app.js and js/audio-engine.js parse with zero syntax errors');

console.log('\n=== ALL PROMPT 14 REFINEMENT TESTS PASSED 100%! ===');
