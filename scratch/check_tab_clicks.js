const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('pitch-tone-tab') || l.includes('tabTone0') || l.includes('tabTone1') || l.includes('tabTone2')) {
    console.log(`L${idx+1}: ${l}`);
  }
});
