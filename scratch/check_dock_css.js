const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const idx = css.indexOf('.master-audio-dock');
console.log(css.substring(idx, idx + 800));
