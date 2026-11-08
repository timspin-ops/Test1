const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerQuickFavsRow"');
console.log(html.slice(sIdx - 100, sIdx + 1200));
