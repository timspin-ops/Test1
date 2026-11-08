const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('syncEditorWithActiveTone', pos)) !== -1) {
    console.log(appJs.slice(pos - 30, pos + 300));
    pos += 25;
}
