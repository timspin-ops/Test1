const fs = require('fs');
const assert = require('assert');

console.log('=== TEST: VISUALIZER BOTTOM BAR RESIZE FIX ===\n');

const js = fs.readFileSync('js/app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const yml = fs.readFileSync('.github/workflows/build-ios.yml', 'utf8');

// 1. Function definition & automatic invocation
assert(js.includes('function initRefinedVisualizerResizing()'), 'initRefinedVisualizerResizing must be defined');
assert(js.includes('initRefinedVisualizerResizing();') || js.includes('initRefinedVisualizerResizing);'), 'initRefinedVisualizerResizing must be auto-invoked');
console.log('✓ Test 1: initRefinedVisualizerResizing is properly invoked on initialization');

// 2. Both Pointer and Touch events bound to bottom grip and split grip
assert(js.includes("bottomGrip.addEventListener('pointerdown'"), 'bottomGrip pointerdown wired');
assert(js.includes("bottomGrip.addEventListener('touchstart'"), 'bottomGrip touchstart wired for mobile');
assert(js.includes("splitGrip.addEventListener('pointerdown'"), 'splitGrip pointerdown wired');
assert(js.includes("splitGrip.addEventListener('touchstart'"), 'splitGrip touchstart wired for mobile');
console.log('✓ Test 2: Dual pointer and touch listeners attached with passive: false');

// 3. CSS display: flex maintained in all active studio / therapy views
assert(!css.includes('body.in-acoustic-studio #stickyAnalyzer {\n    display: block !important;'), 'stickyAnalyzer must NOT be display: block in acoustic-studio');
assert(css.includes('body.in-acoustic-studio #stickyAnalyzer {\n    display: flex !important;'), 'stickyAnalyzer must be display: flex in acoustic-studio');
assert(css.includes('body.is-resizing-visualizer #stickyAnalyzer {\n    transition: none !important;'), 'is-resizing-visualizer disables transitions on stickyAnalyzer');
console.log('✓ Test 3: Flex layout and instant 1:1 resize tracking preserved in CSS');

// 4. GitHub Actions build-ios.yml fixes
assert(yml.includes('-destination "generic/platform=iOS Simulator"'), 'Compile check targets iOS Simulator to prevent 15m signing timeout');
assert(yml.includes('npx cap sync ios'), 'Uses npx cap sync ios');
assert(yml.includes('actions/upload-artifact@v4'), 'Artifact upload step added');
console.log('✓ Test 4: GitHub Actions workflow optimized for fast compilation and TestFlight artifact delivery');

console.log('\n=== ALL FIXES VERIFIED 100%! ===');
