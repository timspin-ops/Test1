const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
console.log('--- Lines 8765-8800 ---');
console.log(lines.slice(8765, 8800).join('\n'));
console.log('--- Lines 14635-14660 ---');
console.log(lines.slice(14635, 14660).join('\n'));
