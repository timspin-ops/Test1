const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('playNextCRTone() {');
const slice = engine.slice(idx + 1800, idx + 4000);
const lines = slice.split('\n');
lines.forEach((l, i) => {
  if (l.includes('gain') || l.includes('vol') || l.includes('Vol')) {
    console.log((i + 1) + ':', l.trim());
  }
});
