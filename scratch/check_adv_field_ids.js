const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('ADV_FIELD_IDS', pos)) !== -1) {
    console.log(`ADV_FIELD_IDS at ${pos}:`);
    console.log(appJs.slice(Math.max(0, pos - 50), Math.min(appJs.length, pos + 250)));
    pos += 15;
}
