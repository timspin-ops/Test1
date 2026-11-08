const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8').split('\n');
html.slice(html.length - 40).forEach((l, i) => {
  if (l.includes('<script')) console.log(`${l.trim()}`);
});
