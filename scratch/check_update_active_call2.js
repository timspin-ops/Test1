const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('function updateActiveToneFromEditor() {');
console.log(appJs.slice(sIdx + 300, sIdx + 700));
