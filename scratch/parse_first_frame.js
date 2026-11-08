const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const buf = fs.readFileSync(filePath);
let offset = 2802; // after ID3v2 header
while (offset < buf.length - 4) {
    if (buf[offset] === 0xFF && (buf[offset+1] & 0xFE) === 0xFA) { // MPEG 1 Layer 3
        const b1 = buf[offset+1];
        const b2 = buf[offset+2];
        const b3 = buf[offset+3];
        const bitrateIdx = (b2 >> 4) & 0x0F;
        const samplerateIdx = (b2 >> 2) & 0x03;
        const padding = (b2 >> 1) & 0x01;
        const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
        const sampleRates = [44100, 48000, 32000];
        const br = bitrates[bitrateIdx];
        const sr = sampleRates[samplerateIdx];
        const frameLen = Math.floor((144 * (br * 1000) / sr) + padding);
        console.log(`First MP3 frame at ${offset}: bitrate=${br}kbps, sr=${sr}Hz, frameLen=${frameLen}`);
        break;
    }
    offset++;
}
