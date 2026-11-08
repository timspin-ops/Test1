const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

for (let i = 40; i < 60; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
