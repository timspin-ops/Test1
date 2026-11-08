const fs = require('fs');
const lines = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

console.log('=== Isochronic Filter (2440-2455) ===');
for (let i = 2440; i < 2455; i++) console.log(`${i+1}: ${lines[i]}`);

console.log('=== Stereo Noise Carrier Filters (2515-2530) ===');
for (let i = 2515; i < 2530; i++) console.log(`${i+1}: ${lines[i]}`);
