const fs = require('fs');

const wwwHtml = fs.readFileSync('www/index.html', 'utf8');
const pos = wwwHtml.indexOf('Stimulation Bandwidth');
console.log(wwwHtml.substring(pos - 100, pos + 400));
