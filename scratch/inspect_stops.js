const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const pos1 = eng.indexOf('stopNoise(');
console.log('=== stopNoise ===');
console.log(eng.substring(pos1, pos1 + 1500));

const pos2 = eng.indexOf('stopCRTherapy(');
console.log('=== stopCRTherapy ===');
console.log(eng.substring(pos2, pos2 + 1500));
