const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('renderLibraryView', pos)) !== -1) {
    console.log('renderLibraryView at', pos, ':');
    console.log(appJs.slice(pos, pos + 1500));
    pos += 20;
}
