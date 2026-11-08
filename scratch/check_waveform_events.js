const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf("'pitchWaveform'", pos)) !== -1) {
    console.log(`Match at ${pos}:`, appJs.slice(Math.max(0, pos - 50), Math.min(appJs.length, pos + 250)));
    pos += 15;
}
