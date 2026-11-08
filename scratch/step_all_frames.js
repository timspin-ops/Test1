const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const buf = fs.readFileSync(filePath);

let offset = 2802;
let validFrames = 0;
let invalidJumps = 0;
let lastGoodOffset = 0;

while (offset < buf.length - 128) {
    if (buf[offset] === 0xFF && (buf[offset+1] & 0xFE) === 0xFA) {
        const b2 = buf[offset+2];
        const bitrateIdx = (b2 >> 4) & 0x0F;
        const srIdx = (b2 >> 2) & 0x03;
        const padding = (b2 >> 1) & 0x01;
        const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
        const sampleRates = [44100, 48000, 32000];
        const br = bitrates[bitrateIdx];
        const sr = sampleRates[srIdx];
        if (br && sr) {
            const frameLen = Math.floor((144 * (br * 1000) / sr) + padding);
            validFrames++;
            lastGoodOffset = offset;
            offset += frameLen;
            continue;
        }
    }
    offset++;
    invalidJumps++;
}

console.log(`Valid frames: ${validFrames}, Invalid jumps: ${invalidJumps}`);
console.log(`Last good offset: ${lastGoodOffset}, file length: ${buf.length}`);
console.log(`Audio duration in seconds: ${(validFrames * 1152 / 44100).toFixed(3)}s`);
