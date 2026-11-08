const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="detailedStepCounterText"');
if (idx !== -1) {
  console.log(html.substring(idx - 200, idx + 400));
}
