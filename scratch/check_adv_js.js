const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
let idx = 0;
while ((idx = appJs.indexOf('advBlend', idx)) !== -1) {
    matches.push(idx);
    idx += 'advBlend'.length;
}
console.log('advBlend in app.js:', matches.length);
matches.forEach((pos, i) => {
    console.log(`--- Match ${i + 1} at ${pos} ---`);
    console.log(appJs.slice(Math.max(0, pos - 100), Math.min(appJs.length, pos + 300)));
});

console.log('\n--- pitchWaveform change in app.js ---');
let wPos = 0;
while ((wPos = appJs.indexOf('pitchWaveform', wPos)) !== -1) {
    console.log(`pitchWaveform at ${wPos}:`, appJs.slice(Math.max(0, wPos - 50), Math.min(appJs.length, wPos + 250)));
    wPos += 15;
}
