const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const styleCss = fs.readFileSync('style.css', 'utf8');

// Search for cr-control-cell in index.html
console.log('--- cr-control-cell in index.html ---');
const regex = /<div class="cr-control-cell">[\s\S]*?<\/div>/g;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  console.log(m[0]);
  console.log('---------------------');
}
