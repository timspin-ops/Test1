const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log(lines.slice(8100, 8150).join('\n'));
console.log('--- 8235-8270 ---');
console.log(lines.slice(8235, 8270).join('\n'));
