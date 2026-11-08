const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('function applyInstantTherapyPreset');
if (idx !== -1) {
  console.log(app.substring(idx + 12000, idx + 13500));
}
