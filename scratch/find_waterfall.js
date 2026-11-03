const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while ((pos = html.indexOf('waterfall', pos)) !== -1) {
  console.log(`Pos ${pos}:`);
  console.log(html.slice(Math.max(0, pos - 40), pos + 150).replace(/\n/g, ' '));
  pos += 9;
}
