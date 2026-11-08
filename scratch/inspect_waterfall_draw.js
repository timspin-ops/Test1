const fs = require('fs');

const app = fs.readFileSync('js/app.js', 'utf8');
const pos = app.indexOf('// Draw waterfall row');
if (pos === -1) {
  const pos2 = app.indexOf('analyzerHistoryContext');
  console.log(app.substring(pos2, pos2 + 2500));
} else {
  console.log(app.substring(pos, pos + 2500));
}
