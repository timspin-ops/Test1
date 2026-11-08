const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('intelligentInfill') || l.includes('setupNotchFlankInfill')) {
    console.log(`L${idx+1}: ${l}`);
  }
});
