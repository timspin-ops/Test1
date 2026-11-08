const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /focus[-_ ]?flow/gi;
let m;
while ((m = regex.exec(appJs)) !== null) {
  console.log(`Match at ${m.index}:`);
  console.log(appJs.substring(Math.max(0, m.index - 100), Math.min(appJs.length, m.index + 200)));
  console.log('---');
}
