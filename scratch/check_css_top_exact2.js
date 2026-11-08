const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const sIdx = css.indexOf('.analyzer-top-actions {');
console.log(css.slice(sIdx - 50, sIdx + 400));
