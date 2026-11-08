const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');
lines.forEach((l, i) => {
  if (l.includes("addEventListener('click") || l.includes('addEventListener("click')) {
    if (l.includes('document.') || l.includes('window.')) {
      console.log(i + 1, l.trim());
    }
  }
});
