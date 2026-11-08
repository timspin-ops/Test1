const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
console.log('--- gamma-40.js 820-880 ---');
console.log(gamma.slice(820, 880).join('\n'));

console.log('--- gamma-40.js 1350-1420 ---');
console.log(gamma.slice(1350, 1420).join('\n'));
