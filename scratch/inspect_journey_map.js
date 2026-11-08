const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const pos = appJs.indexOf('JOURNEY_METADATA_MAP = {');
console.log(appJs.substring(pos, pos + 2500));
