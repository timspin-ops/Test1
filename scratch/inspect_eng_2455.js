const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

[2455, 2741].forEach(lineNum => {
  console.log(`=== Around Line ${lineNum} ===`);
  for (let i = Math.max(0, lineNum - 3); i < Math.min(lines.length, lineNum + 4); i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
});
