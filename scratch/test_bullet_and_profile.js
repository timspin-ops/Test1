const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/app.js', 'utf8');

assert(!html.includes('Profile Active &bull;'), 'index.html must not contain raw Profile Active &bull;');
assert(!html.includes('&bull;'), 'index.html must not contain any raw &bull; entity');
assert(!js.includes("headline.textContent = 'Profile Active &bull;"), 'js must not set raw &bull;');
assert(html.includes('id="consumerProfileHeadline">Profile Active • Sound Tailored'), 'index.html has clean bullet');
assert(html.includes('id="detailedIntakeSection"'), 'Upfront tone intake exists in index.html');
assert(html.includes('id="detailedNextToneTransition"'), 'Next tone transition card exists in index.html');
assert(js.includes('detailed2AFC.octaveTested = true'), 'Octave checking logic exists in app.js');

console.log('✓ All verification tests passed 100%!');
