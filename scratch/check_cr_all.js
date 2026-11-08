const fs = require('fs');
const code = fs.readFileSync('js/app.js', 'utf8');

const regex = /startAtmosphereCRReset|startCRTherapy|stopCRTherapy|isAtmoCRResetEnabled/g;
let m;
while ((m = regex.exec(code)) !== null) {
  const line = code.substring(0, m.index).split('\n').length;
  console.log(`Line ${line}: ${m[0]} -> ${code.substring(m.index - 30, m.index + 80).replace(/\n/g, ' ')}`);
}
