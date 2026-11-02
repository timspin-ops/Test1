const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('gatePitchMatch');
console.log(JSON.stringify(html.substring(idx - 150, idx + 60)));
