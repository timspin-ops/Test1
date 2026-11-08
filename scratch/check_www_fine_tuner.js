const fs = require('fs');

const wwwHtml = fs.readFileSync('www/index.html', 'utf8');
const start = wwwHtml.indexOf('Frequency Fine-Tuner Deck');
console.log(wwwHtml.substring(start, start + 1200));
