const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /tabTone/g;
let m;
while ((m = regex.exec(appJs)) !== null) {
  console.log(m.index, appJs.substring(m.index - 50, m.index + 80));
}
