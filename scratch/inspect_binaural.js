const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('id="viewBinaural"');
const end = html.indexOf('<!-- Box 5: Brainwave Journey & Sweeps');
console.log(html.substring(start, end));
