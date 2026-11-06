const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('playNextCRTone() {');
console.log(engine.slice(idx + 3200, idx + 4500));
