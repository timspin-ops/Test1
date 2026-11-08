const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

console.log(css.slice(css.length - 800));
