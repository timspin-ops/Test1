const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
console.log('app.js total lines:', app.split('\n').length);
console.log('app.js last 50 lines:');
console.log(app.split('\n').slice(-50).join('\n'));
