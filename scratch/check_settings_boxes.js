const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const endModal = html.indexOf('id="calibrationModal"', sIdx);
const settingsModalHtml = html.slice(sIdx, endModal);

const regex = /<summary>([\s\S]*?)<\/summary>/g;
let m;
while ((m = regex.exec(settingsModalHtml)) !== null) {
    console.log(m[1].trim().replace(/\s+/g, ' '));
}
