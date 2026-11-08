const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const idx = indexHtml.indexOf('Stimulation Bandwidth');
console.log(indexHtml.slice(idx - 200, idx + 800));
