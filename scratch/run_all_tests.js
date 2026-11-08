const { execSync } = require('child_process');
const fs = require('fs');

const testFiles = fs.readdirSync('scratch').filter(f => f.startsWith('test_') && f.endsWith('.js') && f !== 'test_dom_clicks.js');

let pass = 0;
let fail = 0;
for (const f of testFiles) {
    try {
        execSync(`node scratch/${f}`, { stdio: 'pipe' });
        console.log(`✓ PASS: ${f}`);
        pass++;
    } catch (e) {
        console.log(`✗ FAIL: ${f} (${e.message.split('\n')[0]})`);
        fail++;
    }
}
console.log(`\nTotal: ${pass} passed, ${fail} failed.`);
