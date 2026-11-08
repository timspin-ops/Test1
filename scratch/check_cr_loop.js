const fs = require('fs');
const lines = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

for (let i = 3150; i < 3180; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
