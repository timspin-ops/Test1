const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="consumerSettingsModal"');
if (idx !== -1) {
  console.log(html.substring(idx + 6000, idx + 10000));
}
