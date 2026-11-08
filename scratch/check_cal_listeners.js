const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
let idx = 0;
while ((idx = appJs.indexOf('btnSettingsVolumeCal', idx)) !== -1) {
    matches.push(idx);
    idx += 'btnSettingsVolumeCal'.length;
}
console.log('Occurrences of btnSettingsVolumeCal in app.js:', matches.length);
matches.forEach((pos, i) => {
    console.log(`--- Match ${i + 1} at ${pos} ---`);
    console.log(appJs.slice(Math.max(0, pos - 150), Math.min(appJs.length, pos + 250)));
});
