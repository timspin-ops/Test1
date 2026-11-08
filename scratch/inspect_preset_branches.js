const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const pos = appJs.indexOf("if (presetKey === 'babbling-brook')");
if (pos !== -1) {
  console.log(appJs.substring(pos, pos + 2000));
} else {
  const pos2 = appJs.indexOf("presetKey === 'thunder-serenity'");
  console.log(appJs.substring(pos2 - 100, pos2 + 1500));
}
