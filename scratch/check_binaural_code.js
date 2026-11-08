const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const bIdx = html.indexOf('id="binauralPanel"');
const sub = html.slice(bIdx, bIdx + 8000);

const box1Start = sub.indexOf('<!-- Box 1:');
const box2Start = sub.indexOf('<!-- Box 2:');
const box3Start = sub.indexOf('<!-- Box 3:');

console.log('box1Start:', box1Start, 'box2Start:', box2Start, 'box3Start:', box3Start);
console.log('--- Box 1 ---');
console.log(sub.slice(box1Start, box2Start));
console.log('--- Box 2 ---');
console.log(sub.slice(box2Start, box3Start));
