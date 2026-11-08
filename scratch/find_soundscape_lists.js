const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

console.log('=== Noise select options in index.html ===');
const noiseSelect = indexHtml.match(/<select id="noiseType"[\s\S]*?<\/select>/);
if (noiseSelect) console.log(noiseSelect[0]);

console.log('=== Soundscapes in Library view in index.html ===');
const libMatch = indexHtml.match(/id="viewLibrary"[\s\S]{0,2000}/);
if (libMatch) console.log(libMatch[0]);
