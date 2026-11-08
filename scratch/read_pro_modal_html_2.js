const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="tinieProModal"');
if (idx !== -1) {
  console.log(html.substring(idx + 2200, idx + 4500));
}
