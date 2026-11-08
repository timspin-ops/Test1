const fs = require('fs');

console.log('index.html size:', fs.statSync('index.html').size);
console.log('js/app.js size:', fs.statSync('js/app.js').size);
console.log('js/audio-engine.js size:', fs.statSync('js/audio-engine.js').size);
console.log('style.css size:', fs.statSync('style.css').size);
