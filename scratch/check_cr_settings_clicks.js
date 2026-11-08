const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

console.log('--- Search "CR" in button / settings in index.html ---');
const regex = /<button[^>]*>[^<]*CR[^<]*<\/button>/gi;
let m;
while ((m = regex.exec(indexHtml)) !== null) {
  console.log(m[0]);
}

console.log('--- Search settings / config for CR ---');
const regex2 = /id=["'][^"']*cr[^"']*["']/gi;
const set = new Set();
while ((m = regex2.exec(indexHtml)) !== null) {
  set.add(m[0]);
}
console.log(Array.from(set));
