const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const idx = app.indexOf('const TiniePro =') !== -1 ? app.indexOf('const TiniePro =') : app.indexOf('window.TiniePro =');
console.log('TiniePro location:', idx);
if (idx !== -1) {
  console.log(app.substring(idx, idx + 2500));
} else {
  // search for "TiniePro ="
  const lines = app.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('TiniePro =') || l.includes('class TiniePro') || l.includes('var TiniePro =') || l.includes('let TiniePro =')) {
      console.log(`${i+1}: ${l}`);
    }
  });
}
