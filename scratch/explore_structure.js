const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const start = html.indexOf('id="viewDashboard"');
const end = html.indexOf('id="viewInstantRelief"');
const snippet = html.substring(start, end);
const ids = [...snippet.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
console.log('viewDashboard IDs:', ids);
