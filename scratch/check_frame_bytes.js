const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const buf = fs.readFileSync(filePath);
console.log('Bytes at 360s:');
const fps = 44100 / 1152;
// find frame at 362s:
let offset = 2802;
let s = 0;
while (offset < buf.length - 1045) {
    s = (offset - 2802) / 40000;
    if (s >= 362 && s <= 363) {
        console.log(`At time ${s.toFixed(2)}s:`, buf.subarray(offset, offset + 40));
        break;
    }
    offset += 1045; // 320kbps frameLen
}
console.log('Bytes at 367s:');
while (offset < buf.length - 1045) {
    s = (offset - 2802) / 40000;
    if (s >= 367) {
        console.log(`At time ${s.toFixed(2)}s:`, buf.subarray(offset, offset + 40));
        break;
    }
    offset += 1045;
}
