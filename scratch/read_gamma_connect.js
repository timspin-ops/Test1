const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
console.log(gamma.slice(150, 250).join('\n'));
