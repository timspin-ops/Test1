const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf("document.getElementById('masterNoiseToggle')");
if (idx !== -1) {
  console.log(app.substring(idx - 50, idx + 1000));
}
