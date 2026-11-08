const fs = require('fs');
const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const lines = eng.split('\n');
console.log(lines.slice(145, 160).join('\n'));
