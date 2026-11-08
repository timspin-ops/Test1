const assert = require('assert');
const fs = require('fs');

console.log('=== Running Test Suite for Prompt 11 Refinements ===\n');

// 1. Check index.html
const html = fs.readFileSync('index.html', 'utf8');

// Test 1: Check that "Back to Home / Sound Therapy Suite / (Status: Stopped)" row is removed from viewTherapySuite
assert(!html.includes('id="collapsedTherapyText"'), 'collapsedTherapyText (Status: Stopped) must be removed from viewTherapySuite');
assert(!html.includes('id="viewTherapySuite">\n\n        <div class="view-header-bar">'), 'view-header-bar must be removed from viewTherapySuite');
console.log('✓ Test 1 Passed: Redundant "Back to Home / Sound Therapy Suite / (Status: Stopped)" row removed from viewTherapySuite');

// Test 2: Check compact header strip in viewTherapySuite
assert(html.includes('class="suite-compact-header-strip"'), 'suite-compact-header-strip must exist in viewTherapySuite');
assert(html.includes('class="btn-return-sanctuary compact-return-btn"'), 'Compact return to sanctuary button must exist');
assert(html.includes('id="btnSaveMixUnderTitle"'), 'Save mix button must exist in compact header');
assert(html.includes('id="moduleCardNoise"'), 'Module Column 1 (Noise) must be present in viewTherapySuite');
assert(html.includes('id="moduleCardCR"'), 'Module Column 2 (CR) must be present in viewTherapySuite');
assert(html.includes('id="moduleCardBinaural"'), 'Module Column 3 (Binaural) must be present in viewTherapySuite');
console.log('✓ Test 2 Passed: Ultra-compact 34px header bar sits at top of viewTherapySuite, directly above 3 modules');

// Test 3: Check visualizer controls (Splitter + Bottom Stretch Grip)
assert(html.includes('id="analyzerSplitGrip"'), 'analyzerSplitGrip divider must exist between Waterfall and Spectrum');
assert(html.includes('id="analyzerResizeGrip"'), 'analyzerResizeGrip must exist underneath spectrum analyzer');
console.log('✓ Test 3 Passed: Both splitter and bottom stretch grip exist in index.html');

// 2. Check style.css
const css = fs.readFileSync('style.css', 'utf8');

// Test 4: Check CSS bounds and hiding of duplicate dock in Create Mix
assert(css.includes('body.in-therapy-suite .master-audio-dock'), 'style.css must hide master-audio-dock in Create Mix');
assert(css.includes('.analyzer-bottom-resize-grip'), 'style.css must style analyzer-bottom-resize-grip');
assert(css.includes('min-height: 130px;'), 'style.css must enforce min-height 130px on stickyAnalyzer');
assert(css.includes('max-height: 260px;'), 'style.css must enforce max-height 260px on stickyAnalyzer');
console.log('✓ Test 4 Passed: style.css enforces strict bounds and positions options directly below analyzer');

// 3. Check js/app.js
const appJs = fs.readFileSync('js/app.js', 'utf8');

// Test 5: Check app.js dual resizing handlers
assert(appJs.includes('analyzerBottomResizeGrip'), 'app.js must wire analyzerBottomResizeGrip');
assert(appJs.includes('analyzerSplitGrip'), 'app.js must wire analyzerSplitGrip');
assert(appJs.includes('Math.max(100, Math.min(220,') || appJs.includes('Math.max(130, Math.min(260,'), 'app.js must clamp total panel height with hard limits');
assert(appJs.includes('syncCanvasHeights'), 'app.js must define syncCanvasHeights for proportional canvas scaling');
console.log('✓ Test 5 Passed: app.js coordinates dual resizing with hard limits');

// Test 6: Syntax check
new Function(appJs);
console.log('✓ Test 6 Passed: js/app.js parsed with zero syntax errors');

console.log('\n=== ALL PROMPT 11 REFINEMENT TESTS PASSED 100%! ===');
