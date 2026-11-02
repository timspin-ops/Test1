const fs = require('fs');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');
const lines = gamma.split('\n');

for (let i = 1175; i < 1210 && i < lines.length; i++) {
    console.log(`Line ${i+1}: ${lines[i]}`);
}
