const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /30s|30-second|30 second|setup wizard|guided matching wizard/gi;
let m;
while ((m = regex.exec(html)) !== null) {
  const line = html.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${html.substring(m.index - 30, m.index + 80).replace(/\n/g, ' ')}`);
}
