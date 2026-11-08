const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

lines.forEach((l, i) => {
  if (l.includes('analyser') || l.includes('Analyser')) {
    console.log(`L${i+1}: ${l}`);
  }
});
