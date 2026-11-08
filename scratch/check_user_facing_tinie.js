const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const lines = appJs.split('\n');

const userFacing = [];
lines.forEach((l, idx) => {
  if (l.includes('Tinie') || l.includes('tinie')) {
    if (l.includes('alert(') || l.includes('addLogEntry(') || l.includes('textContent') || l.includes('innerText') || l.includes('showQuickFavToast') || l.includes('titleEl') || l.includes('Tinie Pro') || l.includes('Tinie Sound Relief')) {
      userFacing.push({ line: idx + 1, text: l.trim() });
    }
  }
});

console.log(`Found ${userFacing.length} user-facing lines in app.js:`);
userFacing.forEach(f => console.log(`L${f.line}: ${f.text}`));
