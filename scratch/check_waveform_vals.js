const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('pitchWaveform', pos)) !== -1) {
    const slice = appJs.slice(pos - 30, pos + 100);
    if (slice.includes('.value')) {
        console.log(`Value assigned at ${pos}:`, slice.trim());
    }
    pos += 15;
}
