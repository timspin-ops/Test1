const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.settings-row-toggle', pos)) !== -1) {
    console.log(css.slice(pos - 50, pos + 400));
    pos += 30;
}

let sPos = 0;
while ((sPos = css.indexOf('.ios-switch', sPos)) !== -1) {
    console.log(css.slice(sPos - 50, sPos + 400));
    sPos += 30;
}
