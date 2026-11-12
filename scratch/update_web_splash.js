const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// Replace splash center content to use the crisp logo lockup
const oldSplashStart = '<div id="auraliteSplashScreen"';
const oldSplashEnd = '</div>\n</div>\n\n<!-- Sticky Interactive Spectrum';

const splashStartIdx = html.indexOf(oldSplashStart);
const splashEndIdx = html.indexOf('<!-- Sticky Interactive Spectrum', splashStartIdx);

if (splashStartIdx === -1 || splashEndIdx === -1) {
    console.error('Could not locate splash section in index.html');
    process.exit(1);
}

const newSplashHTML = `<div id="auraliteSplashScreen" class="auralite-splash-screen" role="dialog" aria-label="Auralite Welcome Splash Screen">
    <div class="splash-ambient-backdrop">
        <div class="splash-aura-orb splash-aura-orb-1"></div>
        <div class="splash-aura-orb splash-aura-orb-2"></div>
    </div>

    <div class="splash-center-content">
        <div class="splash-logo-stage">
            <div class="splash-ripple-ring splash-ripple-1"></div>
            <div class="splash-ripple-ring splash-ripple-2"></div>
            <img src="assets/icons/auralite_logo_lockup.png" alt="Auralite Logo" class="splash-brand-image">
        </div>

        <div class="splash-brand-badge">
            <span class="splash-badge-dot"></span>
            <span>ACOUSTIC COMFORT</span>
        </div>
        <p class="splash-brand-subtitle">Precision-Notched Soundscapes &amp; Neural Calm</p>

        <div class="splash-loader-wrap">
            <div class="splash-loader-track">
                <div class="splash-loader-fill" id="splashLoaderFill"></div>
            </div>
        </div>
    </div>
</div>

`;

html = html.substring(0, splashStartIdx) + newSplashHTML + html.substring(splashEndIdx);

// Also update the Home header logo to use the new icon image
const oldHeaderLogo = `<div class="auralite-header-logo-wrap" id="btnHeaderLogoSplash" role="button" tabindex="0" aria-label="Auralite Logo">`;
const headerLogoIdx = html.indexOf(oldHeaderLogo);
if (headerLogoIdx !== -1) {
    const endHeaderLogoIdx = html.indexOf('</div>\n            <div class="consumer-brand-text">', headerLogoIdx);
    if (endHeaderLogoIdx !== -1) {
        const newHeaderLogoHTML = `<div class="auralite-header-logo-wrap" id="btnHeaderLogoSplash" role="button" tabindex="0" aria-label="Auralite Logo" title="Auralite">
                <img src="assets/icons/auralite_icon_1024.png" alt="Auralite" class="auralite-header-logo-img">
            </div>`;
        html = html.substring(0, headerLogoIdx) + newHeaderLogoHTML + html.substring(endHeaderLogoIdx + 6);
        console.log('Updated Home screen header logo to use auralite_icon_1024.png');
    }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated successfully.');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const extraSplashCSS = `
/* New Auralite Logo Lockup Splash & Header Image */
.splash-brand-image {
    max-width: 280px;
    width: 82vw;
    height: auto;
    display: block;
    filter: drop-shadow(0 12px 30px rgba(0, 0, 0, 0.7)) drop-shadow(0 0 24px rgba(52, 211, 153, 0.25));
    animation: splashEmblemBreathe 3s ease-in-out infinite alternate;
}

.auralite-header-logo-img {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    display: block;
    object-fit: cover;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5), 0 0 10px rgba(52, 211, 153, 0.2);
}
`;

if (!css.includes('.splash-brand-image')) {
    css += '\n' + extraSplashCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('style.css updated with .splash-brand-image');
}
