const fs = require('fs');

console.log('capacitor.config.json:');
console.log(fs.readFileSync('capacitor.config.json', 'utf8'));

console.log('package.json:');
console.log(fs.readFileSync('package.json', 'utf8'));
