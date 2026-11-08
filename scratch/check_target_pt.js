const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('Primary Dashboard Gateways');
console.log(JSON.stringify(html.substring(idx - 60, idx + 40)));
