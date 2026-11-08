const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /function updateTopStatusChips/g;
let m = regex.exec(code);
if (m) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('updateTopStatusChips line: ' + line);
  console.log(code.substring(m.index, m.index + 800));
}
