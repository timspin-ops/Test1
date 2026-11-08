const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /<img[^>]+src=["'](assets\/icons\/[^"']+)["'][^>]*>/g;
let m;
const iconsFound = [];

while ((m = regex.exec(html)) !== null) {
    const fullTag = m[0];
    const src = m[1];
    const pos = m.index;
    
    // get surrounding context (e.g. parent element or nearby text)
    const contextStart = Math.max(0, pos - 300);
    const contextEnd = Math.min(html.length, pos + 300);
    const context = html.substring(contextStart, contextEnd);

    // extract card id or title if possible
    let cardMatch = context.match(/id=["']([^"']+)["']/);
    let titleMatch = context.match(/<(h[1-6]|strong)[^>]*>([^<]+)<\/\1>/i);

    iconsFound.push({
        src,
        tag: fullTag,
        nearbyId: cardMatch ? cardMatch[1] : null,
        nearbyTitle: titleMatch ? titleMatch[2].trim() : null,
        pos
    });
}

console.log('Total img references to assets/icons in index.html:', iconsFound.length);
iconsFound.forEach((item, i) => {
    console.log(`${i+1}. ${item.src} | ID: ${item.nearbyId} | Title: ${item.nearbyTitle}`);
});
