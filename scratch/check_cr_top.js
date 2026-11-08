const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const crIdx = html.indexOf('id="crPanel"');
console.log(html.slice(crIdx, crIdx + 800));
