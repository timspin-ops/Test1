const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');

for (let i = 2455; i < 2468; i++) console.log(`${i+1}: ${lines[i]}`);
for (let i = 2740; i < 2755; i++) console.log(`${i+1}: ${lines[i]}`);
