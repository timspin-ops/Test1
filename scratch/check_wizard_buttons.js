const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /<button[^>]*class="[^"]*wizard[^"]*"[^>]*>[\s\S]*?<\/button>|<div[^>]*class="[^"]*wizard[^"]*"[^>]*>[\s\S]*?<\/div>/gi;
let m;
let count = 0;
while ((m = regex.exec(html)) !== null && count < 25) {
  count++;
  console.log(`Match ${count} at pos ${m.index}:`);
  console.log(m[0].slice(0, 150).replace(/\n/g, ' '));
}
