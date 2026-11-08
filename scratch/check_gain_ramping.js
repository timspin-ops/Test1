const fs = require('fs');
const js = fs.readFileSync('js/audio-engine.js', 'utf8');

const p = js.indexOf('stopNoise(');
console.log('--- stopNoise ---');
console.log(js.slice(p, p + 700));

const p2 = js.indexOf('startNoise(');
console.log('--- startNoise ---');
console.log(js.slice(p2, p2 + 700));

const p3 = js.indexOf('stopAll(');
console.log('--- stopAll ---');
console.log(js.slice(p3, p3 + 700));
