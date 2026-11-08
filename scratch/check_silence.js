const fs = require('fs');

const buf = fs.readFileSync('Sound Samples/The Kailash Path Mix 01.mp3');
let offset = 0;
if (buf.toString('ascii', 0, 3) === 'ID3') {
  offset = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]);
}

const frames = [];
while (offset < buf.length - 4) {
  if (buf[offset] === 0xFF && (buf[offset + 1] & 0xE0) === 0xE0) {
    const b1 = buf[offset + 1];
    const b2 = buf[offset + 2];
    const padding = (b2 >> 1) & 1;
    const frameLen = 1044 + padding; // 320kbps, 44100Hz = 1044 or 1045
    frames.push({ offset, len: frameLen });
    offset += frameLen;
    continue;
  }
  offset++;
}

console.log('Total frames:', frames.length);
// Sample the last 500 frames (approx last 13 seconds)
console.log('Last 20 frames summary:');
for (let i = frames.length - 20; i < frames.length; i++) {
  const f = frames[i];
  // check non-zero bytes in frame payload
  const slice = buf.subarray(f.offset + 36, f.offset + f.len);
  let nonZero = 0;
  for (let b of slice) if (b !== 0) nonZero++;
  console.log(`Frame ${i} (time ${(i * 1152 / 44100).toFixed(1)}s): nonZero bytes = ${nonZero} / ${slice.length}`);
}
