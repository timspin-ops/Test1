const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(html.slice(1920, 2070).join('\n'));
