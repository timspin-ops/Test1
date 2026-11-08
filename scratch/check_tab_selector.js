const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('pitchToneSelectorTabs') || l.includes('tab-tone')) {
    console.log(`L${idx+1}: ${l}`);
  }
});
