const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

[800, 829, 1935, 2029, 2034, 2041, 2453, 2739].forEach(lineNum => {
  console.log(`=== Around Line ${lineNum} ===`);
  for (let i = Math.max(0, lineNum - 5); i < Math.min(lines.length, lineNum + 6); i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
});
