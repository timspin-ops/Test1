const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const sub = html.slice(sIdx);
const box2 = sub.indexOf('Box 2:');
const box3 = sub.indexOf('Box 3:', box2);
console.log(sub.slice(box2, box3 !== -1 ? box3 : box2 + 3000));
