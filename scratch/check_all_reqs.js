const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

console.log('--- INDEX.HTML ---');
console.log('notchEnabled checked:', /id=["']notchEnabled["'][^>]*checked/i.test(html));
console.log('downloadProfileBtn exists:', html.includes('downloadProfileBtn'));
console.log('hapticControlsBody hidden/display none:', /id=["']hapticControlsBody["'][^>]*hidden/i.test(html));
console.log('What Tinnitus Actually Is exists:', html.includes('What Tinnitus Actually Is (In Simple Words)'));
const diagMatches = html.match(/\bdiagnos[a-z]*\b/gi) || [];
console.log('Diagnosis/diagnostic occurrences in index.html:', diagMatches.length, diagMatches.slice(0, 5));

console.log('--- STYLE.CSS ---');
console.log('userCustomPresetsGrid styled:', css.includes('userCustomPresetsGrid'));
console.log('pro-pricing-plans or dual cards styled:', css.includes('pro-plan-card') || css.includes('pro-pricing-options'));

console.log('--- JS/APP.JS ---');
console.log('downloadProfileBtn in app.js:', appJs.includes('downloadProfileBtn'));
console.log('notchEnabled default in app.js:', appJs.includes("notchEnabled") && appJs.includes(".checked = true"));
console.log('TiniePro Model C options in app.js:', appJs.includes('tinie_pro_annual') || appJs.includes('annual'));
