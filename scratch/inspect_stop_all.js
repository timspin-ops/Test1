const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const pos = eng.indexOf('stopAll(');
console.log(eng.substring(pos, pos + 2500));
