const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

console.log('Around 15366:');
console.log(appJs.slice(15200, 16000));

console.log('Around 18136:');
console.log(appJs.slice(17900, 18700));
