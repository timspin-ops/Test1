const assert = require('assert');
const fs = require('fs');

console.log('=== Running Test Suite for User Refinements (Prompt 10 + Prompt 11) ===\n');

// 1. Test index.html
const html = fs.readFileSync('index.html', 'utf8');

// Test 1: Icon inside play buttons removed
assert(!html.includes('id="hearthEmoji"'), 'hearthEmoji icon element must be removed from btnHearthRelief');
assert(!html.includes('<div class="hearth-icon-wrap">'), 'hearth-icon-wrap must be removed from play buttons');
console.log('✓ Test 1 Passed: Icon removed from play buttons in index.html');

// Test 2: Visualizer bottom resize grip present and bounded
assert(html.includes('id="analyzerResizeGrip"'), 'analyzerResizeGrip must exist for stretching both canvases');
assert(html.includes('id="analyzerSplitGrip"'), 'analyzerSplitGrip must be preserved');
console.log('✓ Test 2 Passed: analyzerResizeGrip restored with hard bounds, internal splitter preserved');

// Test 3: Settings Navigation to Create Mix and Audio Lab
assert(html.includes('id="btnSettingsOpenCreateMix"'), 'Settings modal must have button to open Sound Therapy Suite (Create Mix)');
assert(html.includes('id="btnSettingsOpenAudioLab"'), 'Settings modal must have button to open Audio Lab (Advanced Pitch Matching)');
console.log('✓ Test 3 Passed: Direct navigation to Create Mix and Audio Lab added to Settings');

// Test 4: 30-Second Quick Match Wizard modal markup
assert(html.includes('id="quickMatchWizardModal"'), 'quickMatchWizardModal must exist in index.html');
assert(html.includes('data-quick-range="low"'), 'Quick wizard must have Low range option');
assert(html.includes('data-quick-range="mid"'), 'Quick wizard must have Mid range option');
assert(html.includes('data-quick-range="high"'), 'Quick wizard must have High range option');
assert(html.includes('id="quickFreqSlider"'), 'Quick wizard must have continuous frequency slider');
assert(html.includes('id="btnQuickApplyRelief"'), 'Quick wizard must have Apply button');
console.log('✓ Test 4 Passed: 30-Second Quick Match Wizard markup verified');

// Test 5: Detailed Psychoacoustic 2AFC Wizard modal markup
assert(html.includes('id="detailedMatchWizardModal"'), 'detailedMatchWizardModal must exist in index.html');
assert(html.includes('data-choice="A"'), 'Detailed wizard must have Choice A button');
assert(html.includes('data-choice="B"'), 'Detailed wizard must have Choice B button');
assert(html.includes('data-choice="same"'), 'Detailed wizard must have Choice Same button');
assert(html.includes('data-choice="cant_tell"'), 'Detailed wizard must have Choice Cant Tell button');
assert(html.includes('data-choice="cant_hear"'), 'Detailed wizard must have Choice Cant Hear button');
assert(html.includes('250ms silence'), 'Detailed wizard must display 250ms silence sequence gap');
assert(html.includes('id="btnDetailedApplyRelief"'), 'Detailed wizard must have Apply Profile button');
console.log('✓ Test 5 Passed: Detailed Psychoacoustic 2AFC Wizard markup verified');

// 2. Test style.css
const css = fs.readFileSync('style.css', 'utf8');

// Test 6: Visualizer container bounded in CSS
assert(css.includes('min-height: 130px;'), '#stickyAnalyzer must be bounded to min-height 130px');
assert(css.includes('max-height: 260px;'), '#stickyAnalyzer must be strictly bounded to max-height 260px');
assert(css.includes('overflow: hidden;'), '#stickyAnalyzer must have overflow: hidden to prevent dragging over UI');
assert(css.includes('body.visualizer-hidden #stickyAnalyzer {'), 'visualizer-hidden CSS rule must be present');
console.log('✓ Test 6 Passed: style.css bounds stickyAnalyzer and enforces hidden state');

// Test 7: CSS for Hearth button without icon, Settings navigation tiles, and wizard cards
assert(css.includes('.settings-nav-tile'), 'style.css must style settings navigation tiles');
assert(css.includes('.quick-wizard-card'), 'style.css must style 30s quick wizard card');
assert(css.includes('.detailed-wizard-card'), 'style.css must style detailed 2AFC wizard card');
assert(css.includes('.detailed-choice-btn'), 'style.css must style large accessible decision buttons');
console.log('✓ Test 7 Passed: style.css contains all required UI component styles');

// 3. Test js/app.js syntax & logic
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 8: app.js contains functions for both wizards and settings navigation
assert(appJs.includes('function openQuickMatchWizard'), 'app.js must define openQuickMatchWizard');
assert(appJs.includes('function openDetailedPsychoacousticWizard'), 'app.js must define openDetailedPsychoacousticWizard');
assert(appJs.includes('function getEqualLoudnessGain'), 'app.js must implement ISO 226 equal loudness compensation');
assert(appJs.includes('function handle2AFCDecision'), 'app.js must implement 2AFC decision handling');
assert(appJs.includes('initSettingsDirectNavigation'), 'app.js must implement Settings direct navigation wiring');
console.log('✓ Test 8 Passed: app.js exports all wizard controllers and navigation helpers');

// Test 9: Syntax check on app.js
try {
    new Function(appJs);
    console.log('✓ Test 9 Passed: js/app.js parsed with zero syntax errors');
} catch (e) {
    assert.fail('Syntax error in js/app.js: ' + e.message);
}

console.log('\n=== ALL USER REFINEMENT TESTS PASSED 100%! ===');
