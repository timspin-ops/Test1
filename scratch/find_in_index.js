const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const lines = indexHtml.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('therapyRangeReadout') || l.includes('crDurationReadout')) {
    console.log(`index.html L${idx+1}: ${l}`);
  }
});
