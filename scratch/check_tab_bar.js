const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');

console.log(lines.slice(10745, 10815).join('\n'));
