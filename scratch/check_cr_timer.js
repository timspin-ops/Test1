const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startCRTherapy(');
const slice = engine.slice(idx, idx + 8000);
const lines = slice.split('\n');
console.log(lines.slice(75, 140).join('\n'));
