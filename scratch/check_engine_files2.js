const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

const sIdx = engineJs.indexOf('kailash-path.mp3');
console.log(engineJs.slice(sIdx - 150, sIdx + 1200));
