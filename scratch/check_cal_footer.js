const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const cIdx = html.indexOf('id="calibrationModal"');
console.log(html.slice(cIdx + 1500, cIdx + 3500));
