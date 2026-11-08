const fs = require('fs');

const rootHtml = fs.readFileSync('index.html', 'utf8');
const wwwHtml = fs.readFileSync('www/index.html', 'utf8');
const iosHtml = fs.readFileSync('ios/App/App/public/index.html', 'utf8');

console.log('rootHtml === wwwHtml:', rootHtml === wwwHtml);
console.log('rootHtml === iosHtml:', rootHtml === iosHtml);
if (rootHtml !== wwwHtml) {
  console.log('Length root:', rootHtml.length, 'Length www:', wwwHtml.length);
}
