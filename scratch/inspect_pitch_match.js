const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');
const start = lines.findIndex(l => l.includes('id="viewPitchMatch"'));
console.log('viewPitchMatch start:', start + 1);
for (let i = start; i < start + 180 && i < lines.length; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
