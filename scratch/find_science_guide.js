const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const matches = [];
let re = /(How it Works|Science|Acoustic Science|clinical-guide|science-guide)/gi;
let m;
while ((m = re.exec(html)) !== null) {
    matches.push({ text: m[0], index: m.index });
}
console.log('Matches:', matches.length);
matches.forEach(m => {
    console.log(m.text, m.index, html.substring(Math.max(0, m.index - 50), m.index + 120).replace(/\n/g, ' '));
});
