const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const idx = src.indexOf('function applyGuidedProfile(');
console.log(src.slice(idx + 500, idx + 1800));
