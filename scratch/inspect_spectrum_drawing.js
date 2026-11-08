const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('spectrumCtx.beginPath');
if (idx !== -1) {
  console.log(src.slice(idx - 200, idx + 2000));
} else {
  console.log('Not found');
}
