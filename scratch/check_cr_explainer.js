const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const crExplainerIdx = html.indexOf('class="clinical-advanced-drawer cr-explainer-drawer"');
console.log(html.slice(crExplainerIdx - 200, crExplainerIdx + 300));
