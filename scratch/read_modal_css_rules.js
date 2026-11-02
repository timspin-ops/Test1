const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8').split('\n');
console.log('--- style.css 2905-2935 ---');
console.log(css.slice(2905, 2935).join('\n'));

console.log('--- style.css 5920-5955 ---');
console.log(css.slice(5920, 5955).join('\n'));
