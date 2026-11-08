const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

let pos = 0;
while ((pos = js.indexOf('.startBinaural(', pos)) !== -1) {
  console.log(js.slice(Math.max(0, pos - 30), pos + 250).replace(/\n/g, ' '));
  pos += 14;
}
