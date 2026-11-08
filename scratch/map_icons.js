const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');

const icons = fs.readdirSync('assets/icons').filter(f => f.endsWith('.png'));

const result = [];

icons.forEach(icon => {
    const iconPath = `assets/icons/${icon}`;
    const inHtml = html.includes(iconPath);
    const inApp = app.includes(iconPath);

    // find occurrences in html
    let matches = [];
    if (inHtml) {
        const regex = new RegExp(`(<[^>]+src=["']${iconPath}["'][^>]*>)`, 'g');
        let m;
        while ((m = regex.exec(html)) !== null) {
            matches.push(m[1]);
        }
    }

    result.push({
        icon,
        usedInHtml: inHtml,
        usedInApp: inApp,
        htmlMatches: matches
    });
});

fs.writeFileSync('scratch/icon_map.json', JSON.stringify(result, null, 2));
console.log('Processed', icons.length, 'icons');
