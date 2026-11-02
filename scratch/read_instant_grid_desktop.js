const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8').split('\n');
console.log(css.slice(4260, 4290).join('\n'));
