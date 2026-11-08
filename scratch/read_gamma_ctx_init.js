const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8').split('\n');
console.log(gamma.slice(95, 125).join('\n'));
