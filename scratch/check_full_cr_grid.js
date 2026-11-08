const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const start = indexHtml.indexOf('cr-advanced-dropdowns-grid');
const end = indexHtml.indexOf('</details>', start);
console.log(indexHtml.substring(start, end));
