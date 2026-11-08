const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const lines = css.split('\n');
console.log(lines.slice(11965, 11985).join('\n'));
