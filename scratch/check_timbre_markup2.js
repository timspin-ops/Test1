const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('<!-- Timbre Synthesis Controls -->');
console.log(html.slice(sIdx - 100, sIdx + 1000));
