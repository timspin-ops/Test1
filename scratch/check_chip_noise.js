const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = appJs.indexOf('statusChipNoise', pos)) !== -1) {
    console.log(appJs.slice(pos - 40, pos + 350));
    pos += 20;
}
