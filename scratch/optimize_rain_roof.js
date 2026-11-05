const fs = require('fs');
const path = require('path');

const srcPath = 'Sound Samples/Rain Outside on roof.mp3';
const buf = fs.readFileSync(srcPath);

// Target size ~3.5MB (approx 3.5 minutes at 128kbps)
const TARGET_SIZE = 3.5 * 1024 * 1024;

// Find sync word around TARGET_SIZE to end cleanly on an MP3 frame boundary
let cutPoint = TARGET_SIZE;
for (let i = TARGET_SIZE; i < Math.min(buf.length - 4, TARGET_SIZE + 2000); i++) {
  if (buf[i] === 0xFF && (buf[i+1] & 0xE0) === 0xE0) {
    cutPoint = i;
    break;
  }
}

const sliced = buf.slice(0, cutPoint);
console.log(`Original size: ${(buf.length/1024/1024).toFixed(2)} MB`);
console.log(`Optimized size: ${(sliced.length/1024/1024).toFixed(2)} MB`);

const targets = [
  'js/media/rain-roof.mp3',
  'www/js/media/rain-roof.mp3',
  'ios/App/App/public/js/media/rain-roof.mp3'
];

targets.forEach(t => {
  fs.writeFileSync(t, sliced);
  console.log('Updated:', t);
});
