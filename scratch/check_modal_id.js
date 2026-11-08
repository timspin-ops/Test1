const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const regex = /id=["'][^"']*promodal[^"']*["']/gi;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  console.log(m[0]);
}

const regex2 = /id=["'][^"']*sonora[^"']*["']/gi;
while ((m = regex2.exec(indexHtml)) !== null) {
  console.log(m[0]);
}
