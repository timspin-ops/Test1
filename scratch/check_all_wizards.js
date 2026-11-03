const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /Wizard|wizard|Quick Match|Detailed/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const lineNo = html.slice(0, m.index).split('\n').length;
  console.log(`Line ${lineNo}: ${html.slice(Math.max(0, m.index - 30), m.index + 80).replace(/\n/g, ' ')}`);
}
