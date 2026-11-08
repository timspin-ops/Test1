const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const sub = html.slice(sIdx, sIdx + 5000);
console.log(sub.slice(sub.indexOf('Audio &amp; Therapy Controls'), sub.indexOf('</details>', sub.indexOf('Audio &amp; Therapy Controls')) + 10));
