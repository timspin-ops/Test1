const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startNoise(type, vol, notchEnabled');
console.log(engine.slice(idx + 2500, idx + 5500));
