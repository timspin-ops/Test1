const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    if (f === 'node_modules' || f === '.git' || f === 'scratch' || f === 'ios') continue;
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      searchDir(full);
    } else if (f.endsWith('.js') || f.endsWith('.html') || f.endsWith('.css')) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes('2s Fixed')) {
        console.log(`Found "2s Fixed" in ${full}`);
      }
      if (content.includes('±1/6 Oct · Standard')) {
        console.log(`Found "±1/6 Oct · Standard" in ${full}`);
      }
    }
  }
}

searchDir('.');
