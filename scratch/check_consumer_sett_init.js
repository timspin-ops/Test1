const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('consumerSettingsModal', pos)) !== -1) {
    console.log(appJs.slice(pos - 50, pos + 250));
    pos += 30;
}
