const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const buf = fs.readFileSync(filePath);

let offset = 2802; // after ID3v2
let frameIdx = 0;
const frameVolumes = [];

while (offset < buf.length - 1000) {
    if (buf[offset] === 0xFF && (buf[offset+1] & 0xFE) === 0xFA) {
        const b2 = buf[offset+2];
        const bitrateIdx = (b2 >> 4) & 0x0F;
        const samplerateIdx = (b2 >> 2) & 0x03;
        const padding = (b2 >> 1) & 0x01;
        const bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
        const sampleRates = [44100, 48000, 32000];
        const br = bitrates[bitrateIdx];
        const sr = sampleRates[samplerateIdx];
        if (br && sr) {
            const frameLen = Math.floor((144 * (br * 1000) / sr) + padding);
            
            // In MPEG 1 Layer 3 Stereo, side information is 32 bytes after 4-byte header
            // Main data begins after header (4) + side info (32) = 36 bytes.
            // Granule 0 ch 0 global_gain is in side info:
            // bits in side info for stereo:
            // main_data_begin (9 bits), private_bits (3 bits), scfsi (4*2=8 bits) -> total 20 bits (2.5 bytes)
            // Then part2_3_length (12 bits), big_values (9 bits), global_gain (8 bits)
            // Let's sample rough byte energy in frame payload:
            let sum = 0;
            const end = Math.min(buf.length, offset + frameLen);
            for (let i = offset + 36; i < end; i++) {
                sum += Math.abs(buf[i] - 128);
            }
            const avg = sum / (end - offset - 36);
            frameVolumes.push(avg);
            offset += frameLen;
            frameIdx++;
            continue;
        }
    }
    offset++;
}

console.log(`Total MP3 frames: ${frameIdx}`);
const totalSec = (frameIdx * 1152) / 44100;
console.log(`Calculated duration: ${totalSec.toFixed(2)}s`);

// Print volume every 10 seconds
const fps = 44100 / 1152; // ~38.28 frames per second
console.log('\n--- Energy Profile every 10 seconds ---');
for (let s = 0; s < totalSec; s += 10) {
    const fStart = Math.floor(s * fps);
    const fEnd = Math.min(frameVolumes.length, Math.floor((s + 10) * fps));
    let sSum = 0;
    for (let f = fStart; f < fEnd; f++) sSum += frameVolumes[f];
    const sAvg = sSum / (fEnd - fStart);
    const bar = '#'.repeat(Math.round(sAvg / 2));
    console.log(`${s.toString().padStart(3, ' ')}s - ${(s+10).toString().padStart(3, ' ')}s: ${sAvg.toFixed(2).padStart(5, ' ')} | ${bar}`);
}

// Print detailed last 30 seconds (every 1 second)
console.log('\n--- Detailed Last 30 Seconds ---');
for (let s = Math.floor(totalSec - 30); s < totalSec; s++) {
    const fStart = Math.floor(s * fps);
    const fEnd = Math.min(frameVolumes.length, Math.floor((s + 1) * fps));
    let sSum = 0;
    for (let f = fStart; f < fEnd; f++) sSum += frameVolumes[f];
    const sAvg = sSum / Math.max(1, fEnd - fStart);
    const bar = '#'.repeat(Math.round(sAvg / 2));
    console.log(`${s.toString().padStart(3, ' ')}s: ${sAvg.toFixed(2).padStart(5, ' ')} | ${bar}`);
}
