const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /JOURNEY_METADATA_MAP\s*=\s*\{([\s\S]*?)\};/;
let m = regex.exec(code);
if (m) {
  console.log(m[0].substring(0, 1500));
}
