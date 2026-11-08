const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('pitchWizardModal', pos)) !== -1) {
    console.log(css.slice(pos - 100, pos + 300));
    pos += 30;
}
