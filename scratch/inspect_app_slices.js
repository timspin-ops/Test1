const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');

// Target 1: switchAppView around line 11690
const idx1 = content.indexOf('if (viewId === \'viewTherapySuite\') {');
console.log('--- TARGET 1 ---');
console.log(content.substring(idx1 - 200, idx1 + 200));

// Target 2: prepareStudioFromCurrentPlayback around line 11499
const idx2 = content.indexOf('if (audio.isBinauralRunning) {');
console.log('--- TARGET 2 ---');
console.log(content.substring(idx2 - 100, idx2 + 100));

// Target 3: saveCustomMixToFavorites around line 16165
const idx3 = content.indexOf('binOn: !!(document.getElementById(\'mixToggleBinaural\')?.checked');
console.log('--- TARGET 3 ---');
console.log(content.substring(idx3 - 250, idx3 + 250));

// Target 4: playRawMixLayers around line 14748
const idx4 = content.indexOf('var binCarrier = (settings.binauralCarrier && settings.binauralCarrier !== \'sine\')');
console.log('--- TARGET 4 ---');
console.log(content.substring(idx4 - 100, idx4 + 500));
