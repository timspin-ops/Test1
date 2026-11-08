const fs = require('fs');
const lines = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

for (let i = 2270; i < 2360; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
