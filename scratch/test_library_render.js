const fs = require('fs');

const appCode = fs.readFileSync('js/app.js', 'utf8');

// Check JOURNEY_METADATA_MAP
const metaMatch = appCode.match(/const JOURNEY_METADATA_MAP = \{([\s\S]*?)\};/);
const map = eval('({' + metaMatch[1] + '})');

console.log('--- PREDEFINED JOURNEYS ---');
Object.entries(map).forEach(([k, v]) => {
  console.log(`${k}: ${v.title} (${v.sub})`);
});

// Check if babbling-brook is in map
if (map['babbling-brook']) {
  console.log('✓ Babbling Brook is in JOURNEY_METADATA_MAP');
} else {
  console.error('✗ Babbling Brook missing from JOURNEY_METADATA_MAP');
}

// Check getDefaultFavoritesList
const favMatch = appCode.match(/function getDefaultFavoritesList\(\) \{([\s\S]*?)\}/);
console.log('--- DEFAULT FAVORITES LIST ---');
console.log(favMatch[0]);

if (favMatch[0].includes('babbling-brook')) {
  console.log('✓ Babbling Brook is in getDefaultFavoritesList');
} else {
  console.error('✗ Babbling Brook missing from getDefaultFavoritesList');
}
