const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(html.slice(1955, 2015).join('\n'));
