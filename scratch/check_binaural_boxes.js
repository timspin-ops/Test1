const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const bIdx = html.indexOf('id="binauralPanel"');
console.log('binauralPanel at:', bIdx);
const endBIdx = html.indexOf('</section>', bIdx);
const binauralHtml = html.slice(bIdx, bIdx + 12000);

const regex = /<details[\s\S]*?<summary>([\s\S]*?)<\/summary>/g;
let m;
while ((m = regex.exec(binauralHtml)) !== null) {
    console.log('--- Box in binauralPanel ---');
    console.log(m[0].slice(0, 50));
    console.log(m[1].trim().replace(/\s+/g, ' '));
}
