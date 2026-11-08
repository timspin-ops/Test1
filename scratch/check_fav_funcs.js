const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /function (renderQuickFav|renderConsumerFav|renderHomeMix|renderSavedMix)[\s\S]*?\n\}/g;
let m;
while ((m = regex.exec(appJs)) !== null) {
  console.log(m[0].slice(0, 400));
  console.log('---');
}
