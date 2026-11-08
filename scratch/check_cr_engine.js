const fs = require('fs');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

const sIdx = engineJs.indexOf('startCRTherapy(');
console.log(engineJs.slice(sIdx - 50, sIdx + 600));
