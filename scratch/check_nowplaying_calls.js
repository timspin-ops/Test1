const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyInstantTherapyPreset(');
const endIdx = src.indexOf('function ', idx + 100);
const funcText = src.slice(idx, endIdx);

const lines = funcText.split('\n');
lines.forEach((l, i) => {
  if (l.includes('updateConsumerNowPlaying') || l.includes('journeyName')) {
    console.log((i + 1) + ':', l.trim());
  }
});
