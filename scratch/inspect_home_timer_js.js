const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const lines = app.split('\n');
console.log('=== lines 17610-17635 ===');
console.log(lines.slice(17610, 17635).join('\n'));
console.log('=== lines 17760-17785 ===');
console.log(lines.slice(17760, 17785).join('\n'));
