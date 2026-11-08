const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
const endModal = html.indexOf('id="calibrationModal"', sIdx);
const settingsModalHtml = html.slice(sIdx, endModal);

const box4 = settingsModalHtml.indexOf('How It Works, Science &amp; Safety Guide');
console.log(settingsModalHtml.slice(box4, box4 + 3000));
