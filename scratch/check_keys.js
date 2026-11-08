const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const matches = app.match(/tinie_[a-zA-Z0-9_]+/g) || [];
const uniqueKeys = [...new Set(matches)];
console.log('Unique tinie_ keys in js/app.js:', uniqueKeys);
