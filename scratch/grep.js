const fs = require('fs');
const files = ['index.html', 'style.css', 'js/app.js'];
const pats = process.argv.slice(2).map(p => new RegExp(p, 'i'));
files.forEach(f => {
  fs.readFileSync(f, 'utf8').split('\n').forEach((x, i) => {
    if (pats.some(r => r.test(x))) console.log(f + ':' + (i + 1) + ': ' + x.trim().slice(0, 150));
  });
});
