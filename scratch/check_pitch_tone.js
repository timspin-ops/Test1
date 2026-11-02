const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('startPitchTone(');
console.log(engine.substring(idx, idx + 800));
