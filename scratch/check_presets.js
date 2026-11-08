const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const matches = [...app.matchAll(/customUserPresets|quickFavorites|savedPreset/gi)].map(m => m[0]);
console.log('Preset matches in app.js:', [...new Set(matches)]);
