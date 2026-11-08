const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('binauralVolumeSlider')) {
    console.log((i + 1) + ':', l.trim());
  }
});
