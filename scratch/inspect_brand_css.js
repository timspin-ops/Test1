const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');
let idx = 0;
while ((idx = css.indexOf('consumer-brand-group', idx)) !== -1) {
    console.log(css.substring(Math.max(0, idx - 100), idx + 400));
    console.log('---');
    idx += 20;
}
