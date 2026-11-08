const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /function renderLibrary[\s\S]*?\n\}/g;
let m;
while ((m = regex.exec(appJs)) !== null) {
  console.log(m[0].slice(0, 500));
  console.log('---');
}

const regex2 = /libraryItemsContainer/g;
const lines = appJs.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('libraryItemsContainer')) {
    console.log(`L${idx+1}: ${l}`);
  }
});
