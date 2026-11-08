const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const bIdx = html.indexOf('id="binauralPanel"');
const endIdx = html.indexOf('</section>', bIdx);
const sub = html.slice(bIdx, endIdx);

const dMatches = sub.match(/<details[^>]*>[\s\S]*?<summary>[\s\S]*?<\/summary>/g);
console.log('Total details in binauralPanel:', dMatches ? dMatches.length : 0);
if (dMatches) {
    dMatches.forEach((d, i) => {
        console.log(`Box ${i+1}:`, d.replace(/\s+/g, ' ').slice(0, 150));
    });
}
