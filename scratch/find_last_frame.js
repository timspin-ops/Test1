const fs = require('fs');
const filePath = 'js/media/kailash-path.mp3';
const buf = fs.readFileSync(filePath);

// Scan backwards from end of file to find the last valid MP3 frame
let offset = buf.length - 128 - 4; // before ID3v1
while (offset > 2802) {
    if (buf[offset] === 0xFF && (buf[offset+1] & 0xFE) === 0xFA) {
        // verify b2
        const b2 = buf[offset+2];
        const bitrateIdx = (b2 >> 4) & 0x0F;
        const srIdx = (b2 >> 2) & 0x03;
        if (bitrateIdx === 14 && srIdx === 0) { // 320 kbps, 44.1 kHz
            console.log(`Last valid MP3 frame found at byte offset: ${offset}`);
            const sec = (offset - 2802) / 40000;
            console.log(`Time of last valid MP3 frame: ${sec.toFixed(3)}s`);
            break;
        }
    }
    offset--;
}
