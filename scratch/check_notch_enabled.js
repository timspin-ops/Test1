const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

app.split('\n').forEach((l, i) => {
  if (l.includes('notchEnabled')) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
