const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('// Clean, iTunes-style List Rows');
console.log(appJs.slice(sIdx - 100, sIdx + 1800));
