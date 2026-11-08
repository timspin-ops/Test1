const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const start = indexHtml.indexOf('Frequency Fine-Tuner Deck');
const end = indexHtml.indexOf('Sound Timbre, Ear Balance', start);
console.log(indexHtml.substring(start, end));
