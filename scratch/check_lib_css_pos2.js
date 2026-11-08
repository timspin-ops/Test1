const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const sIdx = css.indexOf('.library-header-bar');
console.log(css.slice(sIdx + 300, sIdx + 800));
