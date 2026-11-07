const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('getSavedUserPresets') || l.includes('tinie_user_presets')) {
    console.log((i + 1) + ':', l.trim());
  }
});
