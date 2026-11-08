const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const pos = eng.indexOf('loadArrayBuffer = () => {');
console.log(eng.substring(pos, pos + 2500));
