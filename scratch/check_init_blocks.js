const fs = require('fs');
const lines = fs.readFileSync('js/app.js', 'utf8').split('\n');

console.log('=== Line 8800-8830 ===');
for (let i = 8800; i < 8830 && i < lines.length; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('=== Line 10780-10810 ===');
for (let i = 10780; i < 10810 && i < lines.length; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('=== Line 17440-17480 ===');
for (let i = 17440; i < 17480 && i < lines.length; i++) console.log(`${i+1}: ${lines[i]}`);
