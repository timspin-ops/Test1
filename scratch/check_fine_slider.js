const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('resultsFineSlider')) {
    console.log((i + 1) + ':', l.trim());
  }
});
