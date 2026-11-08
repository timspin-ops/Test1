const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="detailedTestSection"');
if (idx !== -1) {
  console.log(html.substring(idx - 100, idx + 3500));
}
