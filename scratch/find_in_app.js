const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('therapyRangeReadout') || l.includes('crDurationReadout')) {
    console.log(`app.js L${idx+1}: ${l}`);
  }
});
