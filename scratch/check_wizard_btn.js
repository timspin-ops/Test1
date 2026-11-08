const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('btnSettingsOpenWizard', pos)) !== -1) {
    console.log(appJs.slice(pos - 100, pos + 400));
    pos += 30;
}
