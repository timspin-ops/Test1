const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function captureCurrentSuiteSettings');
if (idx !== -1) {
  console.log(src.slice(idx, idx + 2000));
} else {
  console.log('Not found');
}
