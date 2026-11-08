const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.analyzer-top-bar', pos)) !== -1) {
    console.log(css.slice(pos - 30, pos + 400));
    pos += 20;
}

let aPos = 0;
while ((aPos = css.indexOf('.analyzer-top-actions', aPos)) !== -1) {
    console.log(css.slice(aPos - 30, aPos + 350));
    aPos += 20;
}
