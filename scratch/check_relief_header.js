const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const rIdx = html.indexOf('id="viewReliefNow"');
console.log(html.slice(rIdx, rIdx + 800));
