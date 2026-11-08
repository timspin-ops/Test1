const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /id="([^"]+)"[^>]*>[^<]*&bull;/g;
let m;
while ((m = regex.exec(html)) !== null) {
  console.log(`id="${m[1]}": ${m[0]}`);
}
