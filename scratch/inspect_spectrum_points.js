const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('spectrumPoints =');
if (idx !== -1) {
  console.log(src.slice(idx - 200, idx + 1500));
} else {
  // search for spectrumPoints
  const lines = src.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('spectrumPoints')) console.log((i + 1) + ':', l.slice(0, 100));
  });
}
