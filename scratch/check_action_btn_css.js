const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.analyzer-action-btn', pos)) !== -1) {
    console.log(css.slice(pos - 30, pos + 350));
    pos += 20;
}
