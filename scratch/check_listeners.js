const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');

console.log('=== Line 9740-9760 ===');
console.log(lines.slice(9740, 9760).join('\n'));

console.log('=== Line 10465-10485 ===');
console.log(lines.slice(10465, 10485).join('\n'));
