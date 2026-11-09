const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

const sIdx = engineJs.indexOf('"media-kailash-path"');
console.log(engineJs.slice(sIdx - 300, sIdx + 1500));
