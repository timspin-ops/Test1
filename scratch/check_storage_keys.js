const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /localStorage\.(?:getItem|setItem)\(['\"]([^'\"]+)['\"]/g;
let m;
const keys = new Set();
while ((m = regex.exec(code)) !== null) {
  keys.add(m[1]);
}
console.log('All localStorage keys:');
console.log([...keys].sort().join('\n'));
