const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const idx = css.indexOf('.dock-modules-indicator');
console.log(css.substring(idx, idx + 1000));
