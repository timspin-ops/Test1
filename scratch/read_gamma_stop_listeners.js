const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
console.log(gamma.slice(1120, 1155).join('\n'));
