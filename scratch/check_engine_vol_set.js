const fs = require('fs');
const engine = fs.readFileSync('js/audio-engine.js', 'utf8');

const lines = engine.split('\n');
console.log(lines.slice(1615, 1640).join('\n'));
