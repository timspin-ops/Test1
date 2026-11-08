const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const defIdx = appJs.indexOf('function renderLibraryView(');
console.log('function renderLibraryView at:', defIdx);
if (defIdx !== -1) {
    console.log(appJs.slice(defIdx, defIdx + 3000));
}
