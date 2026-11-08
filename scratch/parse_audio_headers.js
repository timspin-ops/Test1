const fs = require('fs');
const path = require('path');

function parseMpegFrameHeader(buf, offset) {
  const b0 = buf[offset];
  const b1 = buf[offset + 1];
  const b2 = buf[offset + 2];
  const b3 = buf[offset + 3];

  if (b0 !== 0xFF || (b1 & 0xE0) !== 0xE0) return null;

  const versionBits = (b1 >> 3) & 0x03;
  const layerBits = (b1 >> 1) & 0x03;
  const protection = (b1 & 0x01) === 0;

  const versions = ['2.5', 'reserved', '2', '1'];
  const layers = ['reserved', 'Layer III', 'Layer II', 'Layer I'];

  const version = versions[versionBits];
  const layer = layers[layerBits];

  const bitrateIdx = (b2 >> 4) & 0x0F;
  const sampleRateIdx = (b2 >> 2) & 0x03;
  const padding = (b2 >> 1) & 0x01;

  const channelBits = (b3 >> 6) & 0x03;
  const channels = ['Stereo', 'Joint Stereo', 'Dual Channel', 'Single Channel (Mono)'][channelBits];

  return { version, layer, bitrateIdx, sampleRateIdx, padding, channels };
}

const dir = 'js/media';
fs.readdirSync(dir).forEach(f => {
  const buf = fs.readFileSync(path.join(dir, f));
  // skip ID3 if present
  let offset = 0;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    const tagSize = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
    offset = 10 + tagSize;
  }
  for (let i = offset; i < Math.min(buf.length - 4, offset + 100000); i++) {
    const header = parseMpegFrameHeader(buf, i);
    if (header && header.layer === 'Layer III') {
      console.log(`${f}: MPEG-${header.version} ${header.layer}, Channels: ${header.channels}`);
      break;
    }
  }
});
