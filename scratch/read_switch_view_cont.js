const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('function switchAppView');
if (idx !== -1) {
  console.log(app.substring(idx + 1800, idx + 3500));
}
