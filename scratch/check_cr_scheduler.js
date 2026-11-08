const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startCRTherapy(');
const slice = engine.slice(idx, idx + 8000);
const lines = slice.split('\n');
lines.forEach((l, i) => {
  if (l.includes('crVolume') || (l.includes('gain') && l.includes('Time'))) {
    console.log((i + 1) + ':', l.trim());
  }
});
