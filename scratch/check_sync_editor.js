const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function syncEditorWithActiveTone');
console.log(appJs.slice(sIdx, sIdx + 900));

const uIdx = appJs.indexOf('function updateActiveToneFromEditor');
console.log(appJs.slice(uIdx, uIdx + 900));
