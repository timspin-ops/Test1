const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

const calIdx = html.indexOf('id="calibrationModal"');
console.log('calibrationModal in index.html:');
console.log(html.slice(calIdx - 50, calIdx + 400));

let cPos = 0;
while ((cPos = css.indexOf('.wizard-modal-overlay', cPos)) !== -1) {
    console.log('CSS .wizard-modal-overlay:');
    console.log(css.slice(cPos, cPos + 300));
    cPos += 30;
}
