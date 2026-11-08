const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const m = js.match(/\.textContent\s*=\s*['"][^'"]*&[a-zA-Z0-9#]+;[^'"]*['"]/g);
console.log('Matches:', m);
