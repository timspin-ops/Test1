const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(html.slice(20, 50).join('\n'));
