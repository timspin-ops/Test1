const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /<header[\s\S]*?<\/header>/g;
let m = regex.exec(html);
if (m) {
  console.log(m[0].substring(0, 1500));
}
