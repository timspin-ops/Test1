const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('const calibratedVol =');
console.log(engine.slice(idx - 600, idx + 600));
