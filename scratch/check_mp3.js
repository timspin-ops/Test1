const fs = require('fs');

const buf = fs.readFileSync('Sound Samples/The Kailash Path Mix 01.mp3');
console.log('Buffer byte length:', buf.length);

// Check ID3v2 header
if (buf.toString('ascii', 0, 3) === 'ID3') {
  const ver = buf[3] + '.' + buf[4];
  const size = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
  console.log('ID3v2 version:', ver, 'tag size:', size);
}
