const fs = require('fs');
const js = fs.readFileSync('js/audio-engine.js', 'utf8');

const p = js.indexOf('stopNoise() {');
console.log(js.slice(p, p + 900));
