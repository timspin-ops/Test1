const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');
const pos = css.indexOf('.pitch-console-top-row .pitch-tone-tab');
console.log(css.substring(pos, pos + 1200));
