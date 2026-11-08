const fs = require('fs');

const wwwHtml = fs.readFileSync('www/index.html', 'utf8');
const lines = wwwHtml.split('\n');

lines.forEach((l, idx) => {
  if (l.includes('pitch-console-top-row')) {
    console.log(`L${idx+1}: ${l}`);
    for (let j = idx; j < idx + 30; j++) {
      console.log(`${j+1}: ${lines[j]}`);
    }
  }
});
