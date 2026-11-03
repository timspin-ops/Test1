const assert = require('assert');
const fs = require('fs');

console.log('=== Running Test Suite for Prompt 12 Refinements ===\n');

// 1. Check index.html
const html = fs.readFileSync('index.html', 'utf8');

// Test 1: suite-modules-interactive-grid wrapper exists
assert(html.includes('<div class="suite-modules-interactive-grid">'), 'suite-modules-interactive-grid must exist in viewTherapySuite');
assert(html.includes('id="moduleCardNoise"') && html.includes('id="moduleCardCR"') && html.includes('id="moduleCardBinaural"'), 'All 3 module columns must exist');
console.log('✓ Test 1 Passed: 3 module columns wrapped in suite-modules-interactive-grid for horizontal layout');

// Test 2: Find My Sound view simplicity and prominent Audio Lab gateway
assert(html.includes('id="cardGatewayToAudioLab"'), 'Prominent gateway card to Audio Lab must exist in viewFindMySound');
assert(html.includes('id="btnOpenAudioLabFromFindSound"'), 'btnOpenAudioLabFromFindSound button must exist');
assert(!html.includes('id="cardLaunchDetailedWizard"'), 'Wizards must be removed from viewFindMySound');
console.log('✓ Test 2 Passed: viewFindMySound simplified with prominent Audio Lab gateway');

// Test 3: Settings modal contains Audio Lab, Acoustic Studio, and Guided Wizards
assert(html.includes('Acoustic Studio (Create Mix)'), 'Settings must refer to Acoustic Studio for creating a mix');
assert(html.includes('Audio Lab (Pitch Matching)'), 'Settings must refer to Audio Lab for pitch matching');
assert(html.includes('id="btnSettingsQuickWizard"'), 'Settings must contain Quick Wizard button');
assert(html.includes('id="btnSettingsDetailedWizard"'), 'Settings must contain Detailed Wizard button');
console.log('✓ Test 3 Passed: Settings modal has clean Acoustic Studio & Audio Lab terminology + both wizards');

// 2. Check style.css
const css = fs.readFileSync('style.css', 'utf8');

// Test 4: Visualizer display and 3-column horizontal grid
assert(css.includes('body.in-therapy-suite #stickyAnalyzer'), 'style.css must show stickyAnalyzer in in-therapy-suite');
assert(css.includes('grid-template-columns: repeat(3, 1fr) !important;'), 'style.css must enforce 3 horizontal columns for modules');
assert(css.includes('max-height: 220px !important;'), 'style.css must enforce max-height 220px ceiling on stickyAnalyzer');
console.log('✓ Test 4 Passed: style.css enforces horizontal 3-column grid and 220px visualizer ceiling');

// 3. Check js/app.js
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 5: Favorites default selection and refill on empty
assert(appJs.includes('function getDefaultFavoritesList'), 'getDefaultFavoritesList must be defined');
assert(appJs.includes("'total-reset'"), 'Default favorites must include total-reset (all 3 modules)');
assert(appJs.includes("'oceanic-breath'"), 'Default favorites must include oceanic-breath (all 3 modules + swell)');
assert(appJs.includes("'gamma40-sensory'"), 'Default favorites must include gamma40-sensory');

// Check Gamma 40 is last in default list
const defMatch = appJs.match(/function getDefaultFavoritesList\(\)\s*\{[\s\S]*?return\s*\[([\s\S]*?)\];/);
assert(defMatch, 'getDefaultFavoritesList return array must be found');
const items = defMatch[1].split(',').map(s => s.trim().replace(/['"]/g, ''));
assert(items[items.length - 1].includes('gamma40-sensory'), 'Gamma 40 must be the LAST favorite in the default list');
console.log('✓ Test 5 Passed: Default favorites have 3-module arrangements, breathing swell, and Gamma 40 as last');

// Test 6: Resizing logic in app.js
assert(appJs.includes('initRefinedVisualizerResizing'), 'initRefinedVisualizerResizing must be defined');
assert(appJs.includes('analyzerSplitGrip'), 'analyzerSplitGrip must be wired');
assert(appJs.includes('analyzerResizeGrip'), 'analyzerResizeGrip must be wired');
assert(appJs.includes('Math.max(100, Math.min(220,'), 'app.js must enforce 100px min and 220px max bounds');
console.log('✓ Test 6 Passed: Refined dual resizing wired with middle split grab and bottom resize grab');

// Test 7: Zero syntax errors
new Function(appJs);
console.log('✓ Test 7 Passed: js/app.js parsed with zero syntax errors');

console.log('\n=== ALL PROMPT 12 REFINEMENT TESTS PASSED 100%! ===');
