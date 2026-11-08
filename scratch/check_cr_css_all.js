const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');

console.log('--- Search for cr-advanced-dropdowns-grid in style.css ---');
const crGridMatches = [];
let idx = 0;
while ((idx = css.indexOf('.cr-advanced-dropdowns-grid', idx)) !== -1) {
  crGridMatches.push(css.substring(idx, idx + 400));
  idx += 28;
}
crGridMatches.forEach((m, i) => console.log(`[${i}]:\n${m}\n`));
