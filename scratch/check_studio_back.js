const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="btnStudioBackToRelief"');
console.log(html.slice(sIdx - 40, sIdx + 160));
