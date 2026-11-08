const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const sIdx = css.indexOf('.sound-advanced-grid label,');
console.log(css.slice(sIdx - 100, sIdx + 400));
