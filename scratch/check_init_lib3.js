const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function initLibraryView()');
console.log(appJs.slice(sIdx + 1300, sIdx + 1900));
