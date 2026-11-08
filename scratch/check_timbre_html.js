const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const tIdx = html.indexOf('pitchWaveform');
console.log('pitchWaveform in index.html at:', tIdx);
console.log(html.slice(tIdx - 200, tIdx + 1500));
