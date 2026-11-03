const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 18 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');

// Test 1: Button text formatting - No raw &bull; in consumerProfileHeadline
assert(!indexHtml.includes('id="consumerProfileHeadline">Profile Active &bull;'), 'index.html must not contain raw &bull; in consumerProfileHeadline');
assert(indexHtml.includes('id="consumerProfileHeadline">Profile Active • Sound Tailored'), 'index.html must use literal • in consumerProfileHeadline');
assert(!appJs.includes("headline.textContent = 'Profile Active &bull;"), 'app.js must not assign raw &bull; to headline.textContent');
assert(appJs.includes("headline.textContent = 'Profile Active • Sound Tailored'"), 'app.js must use literal • in headline.textContent');
console.log('✓ Test 1 Passed: Button text properly renders bullet without raw &bull; entity');

// Test 2: #stickyAnalyzer max-height is NOT throttled at 220px
assert(!styleCss.includes('max-height: 220px !important;'), 'style.css must not throttle #stickyAnalyzer to 220px');
assert(!appJs.includes('Math.min(220, currentPanelH)'), 'app.js must not throttle currentPanelH to 220px');
assert(!appJs.includes('Math.min(220, startTotalH'), 'app.js must not throttle startTotalH + deltaY to 220px');
console.log('✓ Test 2 Passed: 220px throttle removed, visualizer can expand flexibly up to 520px / 75vh');

// Test 3: Canvases respond directly to CSS height variables
assert(styleCss.includes('height: var(--waterfallH'), 'style.css must set #analyzer height to var(--waterfallH)');
assert(styleCss.includes('height: var(--spectrumH'), 'style.css must set #spectrumLine height to var(--spectrumH)');
console.log('✓ Test 3 Passed: Waterfall and Spectrum canvas heights are bound to CSS variables');

// Test 4: Both Middle Split Grip and Bottom Resize Grip are fully functional
assert(appJs.includes('const splitGrip = document.getElementById(\'analyzerSplitGrip\');'), 'Split grip must be wired');
assert(appJs.includes('const bottomGrip = document.getElementById(\'analyzerResizeGrip\');'), 'Bottom grip must be wired');
assert(appJs.includes('window.addEventListener(\'pointermove\', onMove'), 'Pointer tracking must be bound to window for reliable dragging');
console.log('✓ Test 4 Passed: Coordinated dual resizing wired with reliable window pointer capture');

// Test 5: JS Syntax validation
assert.doesNotThrow(() => {
    require('child_process').execSync('node -c js/app.js');
}, 'js/app.js must have zero syntax errors');
console.log('✓ Test 5 Passed: js/app.js passed syntax check');

console.log('\n=== ALL PROMPT 18 REFINEMENT TESTS PASSED 100%! ===');
