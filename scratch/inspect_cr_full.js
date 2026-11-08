const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const startCR = indexHtml.indexOf('cr-advanced-dropdowns-grid');
console.log(indexHtml.slice(startCR + 1500, startCR + 4500));
