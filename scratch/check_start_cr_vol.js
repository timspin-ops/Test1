const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startCRTherapy(');
const slice = engine.slice(idx, idx + 4000);
const lines = slice.split('\n');
lines.forEach((l, i) => {
  if (l.includes('vol') || l.includes('gain') || l.includes('Gain')) {
    console.log((i + 1) + ':', l.trim());
  }
});
