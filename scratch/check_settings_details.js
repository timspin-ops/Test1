const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const closeIdx = html.indexOf('id="calibrationModal"', sIdx);
const modalHtml = html.slice(sIdx, closeIdx);

const detailsMatches = modalHtml.match(/<details[^>]*>/g);
console.log('Details tags in consumerSettingsModal:');
console.log(detailsMatches);

console.log('\n--- btnSettingsVolumeCal in app.js ---');
let pos = 0;
while ((pos = appJs.indexOf('btnSettingsVolumeCal', pos)) !== -1) {
    console.log(appJs.slice(pos - 100, pos + 300));
    pos += 30;
}

console.log('\n--- initCalibrationModal in app.js ---');
const calInitIdx = appJs.indexOf('function initCalibrationModal');
if (calInitIdx !== -1) {
    console.log(appJs.slice(calInitIdx, calInitIdx + 1200));
} else {
    const calInitIdx2 = appJs.indexOf('initCalibrationModal');
    console.log(appJs.slice(calInitIdx2 - 100, calInitIdx2 + 800));
}
