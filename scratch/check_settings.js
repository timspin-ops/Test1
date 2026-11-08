const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sIdx = html.indexOf('id="consumerSettingsModal"');
console.log('consumerSettingsModal at:', sIdx);
if (sIdx !== -1) {
    const endIdx = html.indexOf('</div>\n    </div>\n', sIdx);
    console.log('Settings section:');
    console.log(html.slice(sIdx, sIdx + 4000));
}

console.log('btnSettingsVolumeCal occurrences:');
let pos = 0;
while ((pos = html.indexOf('btnSettingsVolumeCal', pos)) !== -1) {
    console.log('Found at', pos, 'context:', html.slice(pos - 100, pos + 100));
    pos += 20;
}
