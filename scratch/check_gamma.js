const fs = require('fs');
const g = fs.readFileSync('js/gamma-40.js', 'utf8');
const lines = g.split('\n');
console.log(lines.slice(680, 715).join('\n'));
