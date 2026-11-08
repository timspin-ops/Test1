const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const pos1 = eng.indexOf('SOUNDSCAPE_GAIN_FACTORS = {');
console.log(eng.substring(pos1, pos1 + 500));

const pos2 = eng.indexOf('const files = {');
console.log(eng.substring(pos2, pos2 + 500));
