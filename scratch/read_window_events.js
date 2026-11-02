const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');

console.log('--- app.js 4190-4210 ---');
console.log(app.slice(4190, 4210).join('\n'));

console.log('--- app.js 7870-7890 ---');
console.log(app.slice(7870, 7890).join('\n'));
