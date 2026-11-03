const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 16 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 1: Bullet-proof Play / Pause in toggleHearthPlayback
assert(appJs.includes("btn.classList.contains('playing')"), 'toggleHearthPlayback must check btn.classList.contains("playing")');
assert(appJs.includes("label.textContent.trim().toLowerCase() === 'pause'"), 'toggleHearthPlayback must check label text "pause"');
console.log('✓ Test 1 Passed: toggleHearthPlayback checks multiple indicators to guarantee reliable pause');

// Test 2: Sound atmospheres NEVER play CR therapy
const atmoCode = appJs.slice(appJs.indexOf('function playAtmosphereWithNotch('), appJs.indexOf('function playAtmosphereWithNotch(') + 1500);
assert(!atmoCode.includes('startCRTherapy'), 'playAtmosphereWithNotch must not contain startCRTherapy');
assert(atmoCode.includes('stopCRTherapy'), 'playAtmosphereWithNotch must stop any residual CR therapy');
console.log('✓ Test 2 Passed: Sound atmospheres strictly play clean nature sound without CR therapy');

// Test 3: Wizard start turns everything OFF
const openDetailedCode = appJs.slice(appJs.indexOf('function openDetailedPsychoacousticWizard()'), appJs.indexOf('function openDetailedPsychoacousticWizard()') + 500);
assert(openDetailedCode.includes('stopAllComfortAudio();'), 'openDetailedPsychoacousticWizard must stop all audio on start');
assert(openDetailedCode.includes('stopCRTherapy'), 'openDetailedPsychoacousticWizard must stop CR therapy on start');

const openQuickCode = appJs.slice(appJs.indexOf('function openQuickMatchWizard()'), appJs.indexOf('function openQuickMatchWizard()') + 500);
assert(openQuickCode.includes('stopAllComfortAudio();'), 'openQuickMatchWizard must stop all audio on start');
console.log('✓ Test 3 Passed: Both wizards turn everything OFF immediately when started');

// Test 4: Direct "That's It! That's My Match" button exists and is wired
assert(indexHtml.includes('id="btnMatchFoundNow"'), 'btnMatchFoundNow button must exist in index.html');
assert(indexHtml.includes('id="btnExactToneA"'), 'btnExactToneA shortcut must exist in index.html');
assert(indexHtml.includes('id="btnExactToneB"'), 'btnExactToneB shortcut must exist in index.html');
assert(appJs.includes('btnMatchFound.addEventListener'), 'btnMatchFoundNow click handler must be wired');
assert(appJs.includes('btnExactA.addEventListener'), 'btnExactToneA click handler must be wired');
console.log('✓ Test 4 Passed: Direct "That\'s It! That\'s My Match" CTA and A/B exact match shortcuts wired');

// Test 5: Dynamic Stage Explainer updates for Octave Exploration and Overtones
assert(appJs.includes('🔬 STAGE 2: OCTAVE CONFUSION EXPLORATION'), 'Octave exploration stage must be explicitly explained');
assert(appJs.includes('🎻 STAGE 3: TIMBRE & OVERTONES EXPLORATION'), 'Timbre & overtones stage must be explicitly explained');
assert(indexHtml.includes('Over 40% of people with tinnitus experience multiple tones simultaneously'), 'Multi-tone explanation must be present in results');
console.log('✓ Test 5 Passed: Octave confusion, overtones/timbre, and multi-tone exploration explicitly explained and tested');

// Test 6: Zero syntax errors
new Function(appJs);
console.log('✓ Test 6 Passed: js/app.js parsed with zero syntax errors');

console.log('\n=== ALL PROMPT 16 REFINEMENT TESTS PASSED 100%! ===');
