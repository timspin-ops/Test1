const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8').split('\n');
console.log('=== syncTherapyAccordionChips assignments ===');
appJs.forEach((line, idx) => {
    if (line.includes('syncTherapyAccordionChips')) {
        console.log(`${idx + 1}: ${line.trim()}`);
    }
});
