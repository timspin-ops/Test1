const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const tIdx = html.indexOf('<!-- Timbre Synthesis Controls -->');
console.log(html.slice(tIdx, tIdx + 1100));
