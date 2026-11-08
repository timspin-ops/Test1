const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const pos = indexHtml.indexOf('Stimulation Bandwidth');
console.log(indexHtml.substring(pos - 100, pos + 400));
