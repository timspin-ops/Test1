const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');
console.log(ae.slice(635, 670).join('\n'));
