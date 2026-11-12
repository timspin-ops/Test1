const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('drawerScienceControls');
console.log(html.substring(idx - 60, idx + 1000));
