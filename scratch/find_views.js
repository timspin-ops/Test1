const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const matches = html.match(/id=["'](view[^"']+)["']/g);
console.log('Views found:', matches);

const src = fs.readFileSync('js/app.js', 'utf8');
const switchMatches = src.match(/switchAppView\(['"]([^'"]+)['"]\)/g);
console.log('switchAppView calls:', [...new Set(switchMatches)]);
