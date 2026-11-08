const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('crDuration') && (l.includes('badge') || l.includes('pill') || l.includes('text') || l.includes('span'))) {
    console.log(`L${idx+1}: ${l}`);
  }
});
