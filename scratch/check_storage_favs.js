const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('_fav', pos)) !== -1) {
    const slice = appJs.slice(Math.max(0, pos - 40), Math.min(appJs.length, pos + 100));
    if (slice.includes('localStorage')) {
        console.log('localStorage fav at', pos, ':', slice.trim());
    }
    pos += 10;
}
