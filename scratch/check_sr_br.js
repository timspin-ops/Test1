const fs = require('fs');
const path = require('path');

const sampleRates = {
  '1': [44100, 48000, 32000],
  '2': [22050, 24000, 16000],
  '2.5': [11025, 12000, 8000]
};

const bitratesV1L3 = [
  0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, -1
];

const dir = 'js/media';
fs.readdirSync(dir).forEach(f => {
  const buf = fs.readFileSync(path.join(dir, f));
  let offset = 0;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    const tagSize = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
    offset = 10 + tagSize;
  }
  for (let i = offset; i < Math.min(buf.length - 4, offset + 100000); i++) {
    if (buf[i] === 0xFF && (buf[i+1] & 0xE0) === 0xE0) {
      const vBits = (buf[i+1] >> 3) & 0x03;
      const lBits = (buf[i+1] >> 1) & 0x03;
      const v = ['2.5', 'res', '2', '1'][vBits];
      const l = ['res', 'L3', 'L2', 'L1'][lBits];
      if (v === '1' && l === 'L3') {
        const brIdx = (buf[i+2] >> 4) & 0x0F;
        const srIdx = (buf[i+2] >> 2) & 0x03;
        const chIdx = (buf[i+3] >> 6) & 0x03;
        const sr = sampleRates['1'][srIdx];
        const br = bitratesV1L3[brIdx];
        const ch = ['Stereo', 'JointStereo', 'DualCh', 'Mono'][chIdx];
        console.log(`${f}: sr=${sr}Hz, br=${br}kbps, ch=${ch}`);
        break;
      }
    }
  }
});
