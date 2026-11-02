const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('btnOpenQuickMix');
console.log('btnOpenQuickMix in HTML:');
console.log(html.substring(idx - 100, idx + 200));

const modalIdx = html.indexOf('quickMixModal');
console.log('quickMixModal in HTML:', modalIdx !== -1);
