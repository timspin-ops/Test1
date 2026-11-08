const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== Noise Advanced (1755-1810) ===');
for (let i = 1754; i < 1810 && i < lines.length; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('=== Binaural Advanced (2135-2190) ===');
for (let i = 2134; i < 2190 && i < lines.length; i++) console.log(`${i+1}: ${lines[i]}`);
