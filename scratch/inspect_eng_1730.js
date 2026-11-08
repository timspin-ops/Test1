const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

for (let i = 1730; i < 1760; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
