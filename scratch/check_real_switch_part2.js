const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(10900, 10960).join('\n'));
