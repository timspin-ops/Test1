const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startNoise(');
const realDef = engine.indexOf('startNoise(', idx + 10);
console.log(engine.slice(realDef - 50, realDef + 1200));
