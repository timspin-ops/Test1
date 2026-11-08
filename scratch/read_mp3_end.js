const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const stat = fs.statSync(filePath);
console.log('File size:', stat.size);

// Read the last 200 KB of the MP3 file
const fd = fs.openSync(filePath, 'r');
const bufSize = 200000;
const buf = Buffer.alloc(bufSize);
fs.readSync(fd, buf, 0, bufSize, Math.max(0, stat.size - bufSize));
fs.closeSync(fd);

// Check for ID3v1 at the end (last 128 bytes)
if (buf.subarray(bufSize - 128, bufSize - 125).toString() === 'TAG') {
    console.log('ID3v1 tag found at end');
}

// Find frame syncs (0xFF followed by 0xE0 or 0xF0)
let frameCount = 0;
let lastFrames = [];
for (let i = 0; i < bufSize - 4; i++) {
    if (buf[i] === 0xFF && (buf[i+1] & 0xE0) === 0xE0) {
        frameCount++;
        if (lastFrames.length > 10) lastFrames.shift();
        lastFrames.push({ offset: stat.size - bufSize + i, byte1: buf[i].toString(16), byte2: buf[i+1].toString(16) });
    }
}
console.log('Found frames in last 200KB:', frameCount);
console.log('Last frame offsets:', lastFrames);
