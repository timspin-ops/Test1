const fs = require('fs');

const rootHtml = fs.readFileSync('index.html', 'utf8');
const wwwHtml = fs.readFileSync('www/index.html', 'utf8');

const rootLines = rootHtml.split('\n');
const wwwLines = wwwHtml.split('\n');

console.log('rootLines:', rootLines.length, 'wwwLines:', wwwLines.length);
for (let i = 0; i < Math.min(rootLines.length, wwwLines.length); i++) {
  if (rootLines[i] !== wwwLines[i]) {
    console.log(`Diff at line ${i+1}:`);
    console.log('ROOT:', rootLines[i]);
    console.log('WWW :', wwwLines[i]);
    break;
  }
}
