const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');
const pos = eng.indexOf('this.mediaAudioBuffers[type] = decoded;');
console.log(eng.substring(pos, pos + 2500));
