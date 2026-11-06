const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

function searchAll(file, content) {
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    if (l.toLowerCase().includes('save profile')) {
      console.log(file, (i + 1) + ':', l.trim());
    }
  });
}

searchAll('index.html', html);
searchAll('js/app.js', appJs);
