const fs = require('fs');
const lines = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

for (let i = 3180; i < 3225 && i < lines.length; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
