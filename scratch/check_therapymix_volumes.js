const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log('--- Noise volume handling (5735-5770) ---');
console.log(lines.slice(5735, 5770).join('\n'));
console.log('--- CR volume handling (5905-5935) ---');
console.log(lines.slice(5905, 5935).join('\n'));
