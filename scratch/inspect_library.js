const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

// 1. Look for library view in index.html
const libMatches = [];
let idx = 0;
while ((idx = html.indexOf('viewLibrary', idx)) !== -1) {
    libMatches.push(idx);
    idx += 11;
}
console.log('viewLibrary in html:', libMatches);

// Also look for id="library" or "Sound Library"
let pos = 0;
while ((pos = html.indexOf('Library', pos)) !== -1) {
    console.log('Library in html at', pos, ':', html.slice(Math.max(0, pos - 40), Math.min(html.length, pos + 80)).replace(/\n/g, ' '));
    pos += 20;
}

// 2. Check tab bar for Relief
let tabPos = 0;
while ((tabPos = html.indexOf('tabRelief', tabPos)) !== -1) {
    console.log('tabRelief at', tabPos, ':', html.slice(Math.max(0, tabPos - 30), Math.min(html.length, tabPos + 100)).replace(/\n/g, ' '));
    tabPos += 15;
}
