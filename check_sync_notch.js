const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');
for (let i = 15180; i < 15350; i++) {
    if (lines[i].includes('infill') || lines[i].includes('Infill')) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}
