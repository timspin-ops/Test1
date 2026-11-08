const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');

console.log('--- gamma-40.js 885-935 ---');
console.log(gamma.slice(885, 935).join('\n'));

console.log('--- gamma-40.js 1210-1235 ---');
console.log(gamma.slice(1210, 1235).join('\n'));

console.log('--- gamma-40.js 1265-1305 ---');
console.log(gamma.slice(1265, 1305).join('\n'));

console.log('--- gamma-40.js 1320-1355 ---');
console.log(gamma.slice(1320, 1355).join('\n'));
