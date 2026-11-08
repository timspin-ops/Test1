const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.cr-control-cell|\.cr-advanced-dropdowns-grid|\.clinical-advanced-drawer|\.setting-info-btn/g;
let m;
while ((m = regex.exec(css)) !== null) {
  const line = css.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${m[0]}`);
  console.log(css.substring(m.index, m.index + 300));
}
