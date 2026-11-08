const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /\.attribute-label/g;
let m;
while ((m = regex.exec(css)) !== null) {
  const line = css.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}:`);
  console.log(css.substring(m.index, m.index + 200));
}
