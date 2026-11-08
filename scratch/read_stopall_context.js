const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');
const ae = fs.readFileSync('js/audio-engine.js', 'utf8').split('\n');

console.log('--- app.js 4270-4290 ---');
console.log(app.slice(4268, 4290).join('\n'));

console.log('--- app.js 6120-6135 ---');
console.log(app.slice(6115, 6135).join('\n'));

console.log('--- app.js 6770-6785 ---');
console.log(app.slice(6770, 6785).join('\n'));

console.log('--- ae 1280-1290 ---');
console.log(ae.slice(1280, 1290).join('\n'));
