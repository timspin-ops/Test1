const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('compact-return-btn');
console.log(html.slice(sIdx - 60, sIdx + 120));
