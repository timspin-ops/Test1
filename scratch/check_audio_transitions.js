const fs = require('fs');

const eng = fs.readFileSync('js/audio-engine.js', 'utf8');

const regex = /(stopAll|fade|crossfade|transition)[\s\S]{0,100}/gi;
let m;
const matches = [];
while ((m = regex.exec(eng)) !== null) {
  matches.push(m[0]);
}
console.log('Matches count:', matches.length);
matches.slice(0, 10).forEach(m => console.log(m));
