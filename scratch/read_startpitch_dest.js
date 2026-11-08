const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');
console.log(ae.slice(270, 310).join('\n'));
