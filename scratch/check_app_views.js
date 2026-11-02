const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const views = [...html.matchAll(/<div class="app-view[^"]*" id="([^"]+)">/g)].map(m => m[1]);
console.log('App Views currently in index.html:', views);
