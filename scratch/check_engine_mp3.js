const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

let pos = 0;
while ((pos = engineJs.indexOf('.mp3', pos)) !== -1) {
    console.log(engineJs.slice(Math.max(0, pos - 60), Math.min(engineJs.length, pos + 100)));
    pos += 10;
}
