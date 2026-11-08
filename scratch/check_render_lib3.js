const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function renderLibraryView(');
console.log(appJs.slice(defIdx + 5500, defIdx + 9000));
