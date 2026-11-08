const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(10895, 10935).join('\n'));
