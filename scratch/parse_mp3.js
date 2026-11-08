const fs = require('fs');

const buf = fs.readFileSync('Sound Samples/The Kailash Path Mix 01.mp3');
let offset = 0;
if (buf.toString('ascii', 0, 3) === 'ID3') {
  offset = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]);
}

const bitrates = {
  // MPEG 1, Layer 3
  1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
};
const samplerates = [44100, 48000, 32000, 0];

let frameCount = 0;
let totalBitrate = 0;
let firstHeader = null;

while (offset < buf.length - 4) {
  if (buf[offset] === 0xFF && (buf[offset + 1] & 0xE0) === 0xE0) {
    const b1 = buf[offset + 1];
    const b2 = buf[offset + 2];
    const b3 = buf[offset + 3];

    const mpegVersion = (b1 >> 3) & 3; // 3 = MPEG 1
    const layer = (b1 >> 1) & 3; // 1 = Layer 3
    const bitrateIdx = (b2 >> 4) & 0x0F;
    const samplerateIdx = (b2 >> 2) & 3;
    const padding = (b2 >> 1) & 1;

    if (mpegVersion === 3 && layer === 1 && bitrateIdx > 0 && bitrateIdx < 15 && samplerateIdx < 3) {
      const br = bitrates[1][bitrateIdx];
      const sr = samplerates[samplerateIdx];
      const frameLen = Math.floor((144 * br * 1000) / sr) + padding;
      if (!firstHeader) {
        firstHeader = { br, sr, frameLen };
      }
      frameCount++;
      totalBitrate += br;
      offset += frameLen;
      continue;
    }
  }
  offset++;
}

console.log('First header:', firstHeader);
console.log('Frame count:', frameCount);
if (firstHeader && frameCount > 0) {
  const durationSec = (frameCount * 1152) / firstHeader.sr;
  console.log(`Estimated duration: ${durationSec.toFixed(2)} seconds (~${(durationSec / 60).toFixed(2)} mins)`);
  console.log(`Average bitrate: ${(totalBitrate / frameCount).toFixed(0)} kbps`);
}
