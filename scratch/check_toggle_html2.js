const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const sub = html.slice(sIdx, sIdx + 4000);
const box2 = sub.indexOf('Box 2:');
console.log(sub.slice(box2, box2 + 3000));
