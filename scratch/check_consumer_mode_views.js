const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const lines = css.split('\n');
lines.forEach((l, i) => {
  if (l.includes('consumer-mode') && l.includes('view')) {
    console.log((i + 1) + ':', l.trim());
  }
});
