const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const idx = css.indexOf('.container {');
console.log(css.substring(idx, idx + 400));
