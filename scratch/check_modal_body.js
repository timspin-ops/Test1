const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('id="detailedMatchWizardModal"');
if (idx !== -1) {
  console.log(html.substring(idx, idx + 4000));
}
