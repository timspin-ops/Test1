const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('statusChipCR in html:', html.includes('statusChipCR'));
const sIdx = html.indexOf('class="analyzer-status-chips"');
console.log(html.slice(sIdx, sIdx + 500));
