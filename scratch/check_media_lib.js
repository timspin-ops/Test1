const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

const sIdx = engineJs.indexOf('MEDIA_SOUND_LIBRARY');
console.log(engineJs.slice(sIdx, sIdx + 2500));
