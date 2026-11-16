const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const start = css.indexOf('.home-rec-card');
console.log(css.slice(start, start + 1200));
