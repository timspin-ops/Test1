const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('btnSaveMixUnderTitle') || l.includes('btnSaveAsPreset') || l.includes('btnSaveMixFavorite')) {
    console.log((i + 1) + ':', l.trim());
  }
});
