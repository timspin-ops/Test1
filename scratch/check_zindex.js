const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('consumer-settings', pos)) !== -1) {
    console.log(css.slice(pos - 100, pos + 300));
    pos += 30;
}

let zPos = 0;
while ((zPos = css.indexOf('consumerSettingsModal', zPos)) !== -1) {
    console.log('consumerSettingsModal CSS:', css.slice(zPos - 100, zPos + 300));
    zPos += 30;
}
