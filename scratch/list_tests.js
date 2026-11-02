const fs = require('fs');
const files = fs.readdirSync('scratch').filter(f => f.startsWith('test_') && f.endsWith('.js'));
console.log('Test files in scratch:', files);
for (const f of files) {
    try {
        const content = fs.readFileSync('scratch/' + f, 'utf8');
        console.log(`- ${f}: ${content.split('\n').length} lines`);
    } catch (e) {}
}
