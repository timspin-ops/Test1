const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');

const regex = /<button[^>]*>[^<]*Play[^<]*<\/button>/gi;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  console.log('Button:', m[0]);
}
