const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const matches = [...css.matchAll(/\.app-view[^{]*\{[^}]*\}/g)].map(m => m[0]);
console.log('app-view css rules:', matches);
