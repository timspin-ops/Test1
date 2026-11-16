const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find all occurrences of class="container"
let idx = 0;
while ((idx = html.indexOf('class="container"', idx)) !== -1) {
    console.log('class="container" at char:', idx);
    idx += 17;
}

// Find closing tag of <div class="container">
const contStart = html.indexOf('<div class="container">');
console.log('contStart at:', contStart);

// Let's count open/close divs from contStart
let depth = 0;
let pos = contStart;
while (pos < html.length) {
    const nextOpen = html.indexOf('<div', pos);
    const nextClose = html.indexOf('</div>', pos);
    if (nextClose === -1) break;
    if (nextOpen !== -1 && nextOpen < nextClose) {
        depth++;
        pos = nextOpen + 4;
    } else {
        depth--;
        pos = nextClose + 6;
        if (depth === 0) {
            console.log('container closed at pos:', pos);
            console.log(html.slice(pos - 60, pos + 60));
            break;
        }
    }
}
