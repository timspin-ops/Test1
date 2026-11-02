const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const start = html.indexOf('id="viewFindMySound"');
const end = html.indexOf('id="viewMyProgress"');
const snippet = html.substring(start, end);
const matches = [...snippet.matchAll(/Hz/gi)];
console.log('Matches in snippet:', matches.length);
for (const m of matches) {
    console.log(snippet.substring(m.index - 30, m.index + 30));
}
