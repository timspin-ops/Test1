const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const regex = /id=["'][^"']*btnPlayTone[^"']*["']/gi;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  console.log('Match:', m[0], 'at pos:', m.index);
  console.log(indexHtml.substring(m.index - 100, m.index + 200));
}
