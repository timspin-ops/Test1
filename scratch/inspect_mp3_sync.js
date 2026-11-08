const fs = require('fs');
const path = require('path');

const dir = 'js/media';
const files = fs.readdirSync(dir);

function getMp3Info(buf) {
  // Simple check for ID3 tag or MPEG sync word (0xFF 0xFB, 0xFF 0xF3, 0xFF 0xF2, etc.)
  let offset = 0;
  let hasId3 = false;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    hasId3 = true;
    const tagSize = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
    offset = 10 + tagSize;
  }
  
  // Find sync word (11 bits set: 0xFF followed by top 3 bits set)
  let syncFound = false;
  let syncOffset = -1;
  for (let i = offset; i < Math.min(buf.length - 4, offset + 100000); i++) {
    if (buf[i] === 0xFF && (buf[i+1] & 0xE0) === 0xE0) {
      syncFound = true;
      syncOffset = i;
      break;
    }
  }
  return { hasId3, syncFound, syncOffset, totalSize: buf.length };
}

files.forEach(f => {
  const filePath = path.join(dir, f);
  const buf = fs.readFileSync(filePath);
  const info = getMp3Info(buf);
  console.log(`${f}: size=${(info.totalSize/1024/1024).toFixed(2)}MB, syncFound=${info.syncFound}, syncOffset=${info.syncOffset}`);
});
