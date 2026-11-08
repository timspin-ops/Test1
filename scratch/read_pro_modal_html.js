const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="tinieProModal"');
console.log('tinieProModal location:', idx);
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 2500));
}
