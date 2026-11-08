const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const bIdx = html.indexOf('id="binauralPanel"');
const sub = html.slice(bIdx, bIdx + 6200);

const box1Start = sub.indexOf('<!-- Box 1:');
const box3Start = sub.indexOf('<!-- Box 3:');
console.log('--- Current Box 1 and 2 in binauralPanel ---');
console.log(sub.slice(box1Start, box3Start));
