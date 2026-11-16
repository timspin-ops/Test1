const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

// Check viewReliefNow
const start = html.indexOf('id="viewReliefNow"');
const end = html.indexOf('id="viewLibrary"');
const slice = html.slice(start, end);

// Find all classes in viewReliefNow
const classes = new Set();
const matches = slice.matchAll(/class="([^"]+)"/g);
for (const m of matches) {
    m[1].split(/\s+/).forEach(c => classes.add(c));
}
console.log('Total classes in viewReliefNow:', classes.size);

// Check if any class has fixed width > 360px or negative margins or transform
for (const cls of classes) {
    const r = new RegExp('\\.' + cls + '[^{]*\\{([^}]+)\\}', 'g');
    let cm;
    while ((cm = r.exec(css)) !== null) {
        const body = cm[1];
        if (body.includes('width:') && !body.includes('100%')) {
            const wm = body.match(/(?:min-width|max-width|width):\s*([0-9]+px)/);
            if (wm && parseInt(wm[1]) > 380) {
                console.log('Class with large width:', cls, wm[0]);
            }
        }
        if (body.includes('margin-left:') && body.includes('-')) {
            console.log('Negative margin-left:', cls);
        }
    }
}
