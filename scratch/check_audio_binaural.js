const fs = require('fs');
const js = fs.readFileSync('js/audio-engine.js', 'utf8');

const p = js.indexOf('startBinaural(');
console.log(js.slice(p, p + 1400));
