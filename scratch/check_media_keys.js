const fs = require('fs');

// Let's check git logs or older versions if possible
// Or let's inspect NOISE_PALETTES, files in audio-engine.js previously
const audioCode = fs.readFileSync('js/audio-engine.js', 'utf8');
const appCode = fs.readFileSync('js/app.js', 'utf8');

console.log('--- app.js noise options references ---');
const matches = appCode.match(/media-[a-z0-9-]+/g);
const unique = [...new Set(matches)];
console.log(unique);
