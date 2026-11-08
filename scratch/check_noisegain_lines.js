const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const lines = engine.split('\n');
lines.forEach((l, i) => {
  if (l.includes('this.noiseGain.gain')) {
    console.log((i + 1) + ':', l.trim());
  }
});
