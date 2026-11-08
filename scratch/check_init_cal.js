const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
let idx = 0;
while ((idx = appJs.indexOf('initCalibrationModal', idx)) !== -1) {
    matches.push(idx);
    idx += 'initCalibrationModal'.length;
}
console.log('Occurrences of initCalibrationModal in app.js:', matches.length);
matches.forEach((pos, i) => {
    console.log(`--- Match ${i + 1} at ${pos} ---`);
    console.log(appJs.slice(Math.max(0, pos - 100), Math.min(appJs.length, pos + 150)));
});
