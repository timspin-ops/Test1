const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('toggleQuickFavorite', pos)) !== -1) {
    console.log('toggleQuickFavorite at', pos, ':');
    console.log(appJs.slice(Math.max(0, pos - 100), Math.min(appJs.length, pos + 400)));
    pos += 20;
}

let fPos = 0;
while ((fPos = appJs.indexOf('getQuickFavorites', fPos)) !== -1) {
    console.log('getQuickFavorites at', fPos, ':');
    console.log(appJs.slice(Math.max(0, fPos - 100), Math.min(appJs.length, fPos + 400)));
    fPos += 20;
}
