const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const engineJs = fs.readFileSync('js/audio-engine.js', 'utf8');

console.log('--- crSweepDirection in audio-engine.js ---');
const engineMatches = engineJs.split('\n').filter(l => l.includes('sweepDirection') || l.includes('crSweepDirection'));
engineMatches.forEach(l => console.log(l));

console.log('--- crSweepDirection in app.js ---');
const appMatches = appJs.split('\n').filter(l => l.includes('crSweepDirection'));
appMatches.forEach(l => console.log(l));
