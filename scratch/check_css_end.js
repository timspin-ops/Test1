const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
console.log('style.css total lines:', css.split('\n').length);
console.log('style.css last 30 lines:');
console.log(css.split('\n').slice(-30).join('\n'));
