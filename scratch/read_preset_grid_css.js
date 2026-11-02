const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8').split('\n');
console.log('--- style.css 3795-3825 ---');
console.log(css.slice(3795, 3825).join('\n'));

console.log('--- style.css 6260-6310 ---');
console.log(css.slice(6260, 6310).join('\n'));
