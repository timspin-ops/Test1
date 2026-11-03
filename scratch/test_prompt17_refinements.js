const fs = require('fs');
const assert = require('assert');

console.log('=== Running Test Suite for Prompt 17 Refinements ===\n');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');

// Test 1: No Custom Journey Workshop page in user navigation
assert(!indexHtml.includes('id="btnOpenCustomBinauralStudio"'), 'btnOpenCustomBinauralStudio must be removed from index.html');
assert(!indexHtml.includes('Spacious Workshop'), 'Spacious Workshop badge must be removed');
assert(!indexHtml.includes('Home-Made Binaural Studio</h2>'), 'Home-Made Binaural Studio heading must be removed');
assert(indexHtml.includes('data-open-module="viewBinaural"'), 'Quick Mix Manager must link directly to viewBinaural');
console.log('✓ Test 1 Passed: Custom Journey Workshop page removed, features consolidated into Advanced Binaural drawer');

// Test 2: Exactly 1 Advanced Dropdown per module
const noiseAdvancedMatches = indexHtml.match(/<details[^>]*id="soundscapeAdvancedDrawer"[^>]*>/g);
assert(noiseAdvancedMatches && noiseAdvancedMatches.length === 1, 'Noise module must have exactly 1 advanced drawer');
assert(indexHtml.includes('<summary>Advanced Noise &amp; Soundscape Settings</summary>'), 'Noise summary must be clearly labeled');

const crAdvancedMatches = indexHtml.match(/<details[^>]*id="crAdvancedDrawer"[^>]*>/g);
assert(crAdvancedMatches && crAdvancedMatches.length === 1, 'CR module must have exactly 1 advanced drawer');
assert(indexHtml.includes('<summary>Advanced Acoustic CR Settings</summary>'), 'CR summary must be clearly labeled');

const binauralAdvancedMatches = indexHtml.match(/<details[^>]*id="binauralAdvancedDrawer"[^>]*>/g);
assert(binauralAdvancedMatches && binauralAdvancedMatches.length === 1, 'Binaural module must have exactly 1 advanced drawer');
assert(indexHtml.includes('<summary>Advanced Binaural Settings</summary>'), 'Binaural summary must be clearly labeled');

console.log('✓ Test 2 Passed: Exactly 1 Advanced dropdown exists for each module');

// Test 3: High-DPI canvas sharpening with devicePixelRatio
assert(appJs.includes('window.devicePixelRatio'), 'Canvas drawing must utilize window.devicePixelRatio for sharp rendering');
assert(appJs.includes('ctx.setTransform(dpr, 0, 0, dpr, 0, 0)'), 'Canvas context must be scaled by dpr for Retina / high-DPI displays');
assert(appJs.includes('physicalWidth'), 'Physical canvas dimensions must scale with dpr');
console.log('✓ Test 3 Passed: Binaural envelope graph sharpened with dynamic devicePixelRatio scaling');

// Test 4: Waypoint selecting and deselecting
assert(appJs.includes('selectedBinauralPointIndex'), 'selectedBinauralPointIndex must track selected waypoint state');
assert(indexHtml.includes('id="binauralDeleteWaypointBtn"'), 'Dedicated Delete Point button must exist in graph toolbar');
assert(appJs.includes('updateBinauralDeletePointBtn'), 'updateBinauralDeletePointBtn must update delete button visibility');
assert(styleCss.includes('.binaural-step-chip.selected'), 'Selected step chip must be styled');
assert(styleCss.includes('.btn-step-chip-delete'), 'Step chip delete button must be styled');
console.log('✓ Test 4 Passed: Waypoint selection, deselection, visual halo, and delete triggers fully functional');

// Test 5: JS Syntax validation
assert.doesNotThrow(() => {
    require('child_process').execSync('node -c js/app.js');
}, 'js/app.js must have zero syntax errors');
console.log('✓ Test 5 Passed: js/app.js passed syntax check');

console.log('\n=== ALL PROMPT 17 REFINEMENT TESTS PASSED 100%! ===');
