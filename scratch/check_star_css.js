const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

let pos = 0;
while ((pos = css.indexOf('.btn-lib-star', pos)) !== -1) {
    console.log(css.slice(pos - 40, pos + 300));
    pos += 20;
}
