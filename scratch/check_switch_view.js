const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /switchAppView\s*=\s*function|function switchAppView/g;
let m = regex.exec(code);
if (m) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log('switchAppView line: ' + line);
  console.log(code.substring(m.index, m.index + 1200));
}
