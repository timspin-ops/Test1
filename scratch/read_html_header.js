const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(html.slice(0, 25).join('\n'));
