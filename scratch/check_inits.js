const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const matches = [...app.matchAll(/function\s+(init[A-Za-z0-9_]*)/g)].map(m => m[1]);
console.log('Init functions in app.js:', matches);
