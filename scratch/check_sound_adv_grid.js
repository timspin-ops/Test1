const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.sound-advanced-grid', pos)) !== -1) {
    console.log(css.slice(pos - 50, pos + 300));
    pos += 25;
}
