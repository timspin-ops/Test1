const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const p1 = js.indexOf("atmosphere === 'focus'");
console.log('--- Atmosphere focus 1 ---');
console.log(js.slice(p1 - 100, p1 + 600));

const p2 = js.indexOf("atmosphere === 'focus'", p1 + 50);
console.log('--- Atmosphere focus 2 ---');
console.log(js.slice(p2 - 100, p2 + 600));

const p3 = js.indexOf("function startActiveHearthTrack()");
console.log('--- startActiveHearthTrack ---');
console.log(js.slice(p3, p3 + 800));

const p4 = js.indexOf("function toggleHearthPlayback()");
console.log('--- toggleHearthPlayback ---');
console.log(js.slice(p4, p4 + 800));
