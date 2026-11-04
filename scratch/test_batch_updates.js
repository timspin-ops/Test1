const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8');

console.log('=== TEST SUITE ===');

// 1. Spectrum labels
console.log('1. Spectrum Labels:');
const hasOldLeft = html.includes('Left Ear (Cyan)');
const hasL = html.includes('<span class="stereo-legend-pill pill-left"><span class="legend-dot dot-cyan"></span> L</span>');
const hasR = html.includes('<span class="stereo-legend-pill pill-right"><span class="legend-dot dot-coral"></span> R</span>');
console.log('  Old label removed:', !hasOldLeft);
console.log('  L label present:', hasL);
console.log('  R label present:', hasR);

// 2. CR sweep direction
console.log('2. CR Sweep Direction:');
const hasStraightInit = ae.includes('this.crSweepDirection = "straight";');
console.log('  CR default is straight:', hasStraightInit);

// 3. Pitch tabs location & elements
console.log('3. Pitch Tone Tabs:');
const deckIndex = html.indexOf('pitch-top-deck-single');
const tabsIndex = html.indexOf('id="pitchToneSelectorTabs"');
const sliderIndex = html.indexOf('id="freqSlider"');
console.log('  Tabs above slider:', (tabsIndex < sliderIndex && tabsIndex > deckIndex));
const tabsCount = (html.match(/id="pitchToneSelectorTabs"/g) || []).length;
console.log('  Exactly 1 tabs container:', tabsCount === 1);
const hasRemoveSlotBtn = html.includes('id="removeSlotBtn"');
console.log('  Header remove slot button present:', hasRemoveSlotBtn);
const hasRemoveX = html.includes('class="tab-tone-remove-x"');
console.log('  Slot remove-x buttons present:', hasRemoveX);

// 4. Mix Playback & Saving
console.log('4. Mix Playback & Saving:');
const savesNoiseOn = app.includes('noiseOn: isNoise');
const savesBinOn = app.includes('binOn: isBin');
const savesCROn = app.includes('crOn: isCR');
console.log('  Saves noiseOn/binOn/crOn in preset:', savesNoiseOn && savesBinOn && savesCROn);
const checksMasterInPlayback = app.includes('settings.masterNoise !== undefined');
console.log('  Checks masterNoise in raw playback:', checksMasterInPlayback);

// 5. Manage Mixes Deduplication
console.log('5. Manage Mixes Available List Deduplication:');
const deduplicatesAvailable = app.includes('availableKeys = presetKeys.filter(function(k) { return !quickFavIds.includes(k); });');
console.log('  Available journeys exclude starred favorites:', deduplicatesAvailable);

console.log('=== ALL TESTS COMPLETED ===');
