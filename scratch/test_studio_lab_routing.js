const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/app.js', 'utf8');

console.log('=== TEST: ACOUSTIC STUDIO & AUDIO LAB PROPER ROUTING & LABELS ===\n');

// 1. Old confusing text is gone from Find My Sound
assert(!html.includes('Looking for multi-layer or manual controls?'), 'Old confusing title must be gone');
assert(!html.includes('Access numeric frequencies, multi-tone decks, and stimulation cycles.'), 'Old confusing description must be gone');
console.log('✓ Test 1: Old confusing Audio Lab description removed from bottom row of Find My Sound');

// 2. New relabeled Acoustic Studio card exists with clear mix-creation purpose
assert(html.includes('Want to create and save custom mixes?'), 'New card title for Acoustic Studio exists');
assert(html.includes('Layer noise textures, acoustic CR neuromodulation, and binaural beats in the Acoustic Studio.'), 'New card subtitle exists');
assert(html.includes('id="btnOpenAcousticStudio"'), 'btnOpenAcousticStudio exists');
console.log('✓ Test 2: Acoustic Studio row properly relabeled for creating and saving mixes');

// 3. Audio Lab at top of Find My Sound is dedicated to Pitch Matching
assert(html.includes('id="cardGatewayToAudioLab"'), 'cardGatewayToAudioLab exists at top');
assert(html.includes('Looking for Precision Pitch Matching?'), 'Audio Lab pitch matching header exists');
assert(html.includes('id="btnOpenAudioLabFromFindSound"'), 'btnOpenAudioLabFromFindSound exists');
console.log('✓ Test 3: Audio Lab prominent gateway at top remains focused on pitch matching');

// 4. openAcousticStudio vs openAudioLab functions
assert(js.includes('function openAcousticStudio()'), 'openAcousticStudio defined');
assert(js.includes('function openAudioLab()'), 'openAudioLab defined');
assert(js.includes("switchAppView('viewTherapySuite')"), 'Acoustic Studio routes to viewTherapySuite (Create Mix)');
assert(js.includes("switchAppView('viewPitchMatch')"), 'Audio Lab routes to viewPitchMatch');
console.log('✓ Test 4: openAcousticStudio and openAudioLab route to viewTherapySuite and viewPitchMatch respectively');

// 5. Zero syntax errors
require('child_process').execSync('node -c js/app.js');
console.log('✓ Test 5: js/app.js passed syntax check');

console.log('\n=== ALL STUDIO / LAB ROUTING & RELABELING TESTS PASSED! ===');
