const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('<div class="analyzer-top-bar">');
console.log(html.slice(sIdx + 2000, sIdx + 3600));
