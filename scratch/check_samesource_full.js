const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const idx = engine.indexOf('const sameSource = this.activeNoiseType === type && this.noiseGain;');
const endIdx = engine.indexOf('playSeamlessAudioLoop', idx);
console.log(engine.slice(idx, idx + 4000));
