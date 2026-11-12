const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
const idx = css.indexOf('.auralite-splash-screen');
console.log(css.substring(idx, idx + 1800));
