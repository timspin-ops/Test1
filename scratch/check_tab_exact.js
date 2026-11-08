const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const tIdx = html.indexOf('id="btnTabReliefNow"');
console.log(html.slice(tIdx - 50, tIdx + 450));
