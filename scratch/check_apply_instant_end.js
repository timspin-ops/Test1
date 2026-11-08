const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyInstantTherapyPreset(');
const endIdx = src.indexOf('function ', idx + 100);
const funcText = src.slice(idx, endIdx);

console.log('Does applyInstantTherapyPreset call updateConsumerNowPlaying?');
console.log(funcText.includes('updateConsumerNowPlaying'));

// Let's print the last 1500 chars of applyInstantTherapyPreset
console.log(funcText.slice(-1500));
