const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

console.log('--- IDs containing gamma in index.html ---');
const ids = html.match(/id="[^"]*gamma[^"]*"/gi);
console.log(ids);

console.log('--- Status bar items in index.html ---');
const statusBarMatches = html.match(/<[^>]+(status|header|dock|top-bar)[^>]*>/gi);
console.log(statusBarMatches ? statusBarMatches.slice(0, 10) : 'none');
