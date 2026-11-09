const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');
for (let i = 11680; i <= 11710; i++) {
    console.log(i + 1, lines[i]);
}
