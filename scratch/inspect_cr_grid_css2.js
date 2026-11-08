const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');
const pos = css.indexOf('.cr-advanced-dropdowns-grid {');
console.log(css.substring(pos, pos + 800));
