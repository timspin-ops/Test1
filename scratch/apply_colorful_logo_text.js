const fs = require('fs');
let css = fs.readFileSync('style.css', 'utf8');

// Update all occurrences of .consumer-logo in style.css to use the vibrant aurora gradient
const regexConsumerLogo = /\.consumer-logo\s*\{[^}]+\}/g;

const logoGradientRule = `.consumer-logo {
    font-size: 23px !important;
    font-weight: 800 !important;
    letter-spacing: -0.4px !important;
    margin: 0 !important;
    line-height: 1.1 !important;
    background: linear-gradient(125deg, #ffffff 12%, #6ee7b7 40%, #38bdf8 72%, #c084fc 100%) !important;
    -webkit-background-clip: text !important;
    -webkit-text-fill-color: transparent !important;
    background-clip: text !important;
    filter: drop-shadow(0 2px 10px rgba(52, 211, 153, 0.24));
    white-space: nowrap !important;
}`;

// Replace the first main declaration
const target1 = `.consumer-logo {
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin: 0;
    color: #fff;
    line-height: 1.1;
    background: linear-gradient(135deg, #ffffff 0%, #94a3b8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}`;

if (css.includes(target1)) {
    css = css.replace(target1, logoGradientRule);
}

// Replace target 2 if present
const target2 = `.consumer-logo {
    font-size: 21px;
    font-weight: 800;
    color: #f8fafc;
    margin: 0;
    letter-spacing: -0.4px;
    line-height: 1.1;
}`;

if (css.includes(target2)) {
    css = css.replace(target2, logoGradientRule);
}

// Also ensure .consumer-brand-text .consumer-logo is explicitly styled
const extraHeaderCSS = `
.consumer-brand-text .consumer-logo {
    background: linear-gradient(125deg, #ffffff 10%, #6ee7b7 38%, #38bdf8 72%, #c084fc 100%) !important;
    -webkit-background-clip: text !important;
    -webkit-text-fill-color: transparent !important;
    background-clip: text !important;
    filter: drop-shadow(0 2px 10px rgba(52, 211, 153, 0.26)) !important;
}
`;

if (!css.includes('.consumer-brand-text .consumer-logo')) {
    css += '\n' + extraHeaderCSS;
}

fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated with colorful Auralite text gradient.');
