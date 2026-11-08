const fs = require('fs');
const path = require('path');

console.log('Reading scratch/sync_all.js...');
console.log(fs.readFileSync('scratch/sync_all.js', 'utf8'));
