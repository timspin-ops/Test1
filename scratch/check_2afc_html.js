const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('Precision Sound Matching');
if (idx !== -1) {
  console.log('2AFC Modal in HTML at index: ' + idx);
  console.log(html.substring(idx - 150, idx + 2000));
}
