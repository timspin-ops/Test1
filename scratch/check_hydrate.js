const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /function hydrateToneSlotsState|function saveToneSlotsState/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}:`);
  console.log(code.substring(m.index, m.index + 800));
}
