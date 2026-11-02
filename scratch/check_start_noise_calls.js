const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const matches = [...app.matchAll(/audio\.startNoise\([^)]*\)/g)].map(m => m[0]);
console.log('audio.startNoise calls in app.js:', matches.slice(0, 10));
