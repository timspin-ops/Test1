const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /([^>\n]{0,30}Relief[^<\n]{0,40})/gi;
let m;
const found = [];
while ((m = regex.exec(html)) !== null) {
    found.push(m[1].trim());
}
console.log('Total matches of Relief:', found.length);
console.log(found.slice(0, 30));
