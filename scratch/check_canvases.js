const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /<canvas[\s\S]*?<\/canvas>/gi;
const canvases = html.match(regex);
console.log('Canvases in index.html:', canvases);
