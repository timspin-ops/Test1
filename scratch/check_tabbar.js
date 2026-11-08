const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const tIdx = html.indexOf('class="ios-tab-bar"');
console.log(html.slice(tIdx, tIdx + 2000));
