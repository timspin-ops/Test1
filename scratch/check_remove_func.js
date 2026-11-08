const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /function removeMatchedTone[\s\S]*?\n\}/;
const m = appJs.match(regex);
if (m) console.log(m[0]);
