const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(15220, 15260).join('\n'));
console.log('--- Document delegation ---');
console.log(lines.slice(15410, 15435).join('\n'));
