const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('btn.className = \'quick-fav-pill-btn\';');
console.log(src.slice(idx, idx + 2000));
