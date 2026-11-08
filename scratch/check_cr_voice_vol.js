const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('playCRVoiceSlot(slotIndex)');
console.log(engine.slice(idx + 1000, idx + 2500));
