const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const matches = [...html.matchAll(/id=[\"'](gateAbout|btnHeaderMembership|headerMembershipText|profileTierBox|btnModePro)[\"']/g)].map(m => m[1]);
console.log('Matches:', matches);

const aboutCards = [...html.matchAll(/<div[^>]*class=[\"'][^\"']*showcase-card[^\"']*[\"'][^>]*data-nav=[\"']viewAbout[\"'][^>]*>[\s\S]*?<\/div>/g)].map(m => m[0]);
console.log('viewAbout showcase cards:', aboutCards.length);
