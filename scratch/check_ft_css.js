const fs = require('fs');

const css = fs.readFileSync('style.css', 'utf8');

const regexes = [
  /pitch-console-top-row[\s\S]*?\{[^}]*\}/g,
  /match-tone-compact-btn[\s\S]*?\{[^}]*\}/g,
  /pitch-tone-selector-tabs[\s\S]*?\{[^}]*\}/g,
  /pitch-tone-tab[\s\S]*?\{[^}]*\}/g,
  /play-stepper-center[\s\S]*?\{[^}]*\}/g,
  /tone-step-deck[\s\S]*?\{[^}]*\}/g
];

regexes.forEach(r => {
  let m;
  while ((m = r.exec(css)) !== null) {
    console.log(m[0]);
    console.log('---');
  }
});
