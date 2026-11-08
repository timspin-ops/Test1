const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.library-header-bar', pos)) !== -1) {
    console.log(css.slice(pos - 40, pos + 350));
    pos += 20;
}
