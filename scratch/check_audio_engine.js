const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

let pos = 0;
while ((pos = engineJs.indexOf('advBlend', pos)) !== -1) {
    console.log(engineJs.slice(pos - 50, pos + 250));
    pos += 20;
}

let tPos = 0;
while ((tPos = engineJs.indexOf('waveform', tPos)) !== -1) {
    console.log(engineJs.slice(tPos - 50, tPos + 250));
    tPos += 50;
}
