const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /data-journey|data-preset|sleep-journey-card|atmosphere-card/g;
let m;
const matches = [];
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  matches.push(`Line ${line}: ${m[0]}`);
}
console.log(matches.slice(0, 30).join('\n'));
