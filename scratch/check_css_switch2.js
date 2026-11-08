const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const sIdx = css.indexOf('.ios-switch {');
console.log(css.slice(sIdx + 600, sIdx + 1200));
