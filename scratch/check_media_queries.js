const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const regex = /@media[^{]+\{([\s\S]*?)\}/g;
let m;
while ((m = regex.exec(css)) !== null) {
  if (m[0].includes('cr-control-cell') || m[0].includes('attribute-label') || m[0].includes('setting-info-btn') || m[0].includes('advanced-drawer-body')) {
    console.log('Media query match:');
    console.log(m[0].substring(0, 400));
  }
}
