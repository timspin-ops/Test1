const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const crIdx = html.indexOf('id="crPanel"');
console.log('crPanel at:', crIdx);
const sub = html.slice(crIdx, crIdx + 4000);
console.log(sub.slice(0, 2500));
