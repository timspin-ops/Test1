const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

html = html.replace(
    '<!-- Analog Rotary Tuning Canvas (Zero Hz Numbers for Beginners) -->',
    '<!-- Analog Rotary Tuning Canvas (Metaphorical Pitch Tuning) -->'
);
fs.writeFileSync('index.html', html, 'utf8');
console.log('Cleaned HTML comment');
