const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const start = html.indexOf('id="tinieProModal"');
const end = html.indexOf('id="modalSaveCustomPreset"');
console.log(html.substring(start, end));
