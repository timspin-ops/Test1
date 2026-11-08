const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function initLibraryView()');
console.log(appJs.slice(sIdx + 700, sIdx + 1500));
