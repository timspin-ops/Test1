const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');
console.log(app.slice(7290, 7370).join('\n'));
