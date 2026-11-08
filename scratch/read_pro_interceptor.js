const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8').split('\n');
console.log(app.slice(7375, 7430).join('\n'));
