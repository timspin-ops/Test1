const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const libIdx = html.indexOf('id="viewLibrary"');
console.log(html.slice(libIdx, libIdx + 1500));
