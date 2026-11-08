const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const fd = fs.openSync(filePath, 'r');
const buf = Buffer.alloc(100);
fs.readSync(fd, buf, 0, 100, 0);
fs.closeSync(fd);
console.log('Start 10 bytes:', buf.subarray(0, 10));
if (buf.subarray(0, 3).toString() === 'ID3') {
    const size = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    console.log('ID3v2 tag found, header size:', size);
}
