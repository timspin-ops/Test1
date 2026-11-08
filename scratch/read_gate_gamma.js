const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="gateGamma40"');
if (idx !== -1) {
  console.log(html.substring(idx - 50, idx + 1200));
}
