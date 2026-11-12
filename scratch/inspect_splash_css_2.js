const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
const idx = css.indexOf('.splash-logo-stage');
console.log(css.substring(idx - 100, idx + 1500));
