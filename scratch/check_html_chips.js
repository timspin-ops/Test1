const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /statusChip[a-zA-Z0-9_-]*/g;
let m;
const chips = new Set();
while ((m = regex.exec(html)) !== null) {
  chips.add(m[0]);
}
console.log('Status chips in HTML:', [...chips]);
