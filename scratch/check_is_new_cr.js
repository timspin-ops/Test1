const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const sIdx = appJs.indexOf('var isNewTrackCR = false;');
console.log(appJs.slice(sIdx - 50, sIdx + 400));
