const fs = require('fs');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

console.log('--- ae init() lines 70 to 140 ---');
console.log(ae.slice(70, 140).join('\n'));
