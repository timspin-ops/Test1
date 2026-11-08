const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
console.log('consumerSettingsModal index:', sIdx);
const sub = html.slice(sIdx);
const box2 = sub.indexOf('Audio &amp; Therapy Controls');
console.log('box2 index inside sub:', box2);
const notchFilIdx = sub.indexOf('Notch Fil', box2);
console.log('notchFilIdx inside sub:', notchFilIdx);
for (let i = notchFilIdx; i < notchFilIdx + 120; i++) {
    console.log(i, sub.charCodeAt(i), JSON.stringify(sub[i]));
}
