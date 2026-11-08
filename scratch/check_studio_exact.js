const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="btnStudioBackToRelief"');
console.log(JSON.stringify(html.slice(sIdx - 60, sIdx + 160)));
