const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');

console.log('--- app.js 7290-7325 ---');
console.log(app.slice(7285, 7325).join('\n'));

console.log('--- app.js 7570-7600 ---');
console.log(app.slice(7565, 7600).join('\n'));

console.log('--- app.js 7675-7710 ---');
console.log(app.slice(7675, 7710).join('\n'));
