const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldSplash = `<div id="auraliteSplashScreen" class="auralite-splash-screen" role="dialog" aria-label="Auralite Welcome Splash Screen">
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
</div>`;

const newSplash = `<div id="auraliteSplashScreen" class="auralite-splash-screen" role="dialog" aria-label="Auralite Welcome Splash Screen">
    <div class="splash-ambient-backdrop">
        <div class="splash-aura-orb splash-aura-orb-1"></div>
        <div class="splash-aura-orb splash-aura-orb-2"></div>
    </div>

    <div class="splash-center-content">
        <div class="splash-logo-wrapper">
            <img src="assets/icons/auralite_logo_lockup_clean.png" alt="Auralite" class="splash-brand-image">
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
</div>`;

if (!html.includes(oldSplash)) {
    console.error('Could not find oldSplash in index.html');
    process.exit(1);
}

html = html.replace(oldSplash, newSplash);
fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated with clean splash logo wrapper.');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

// Replace the old splash CSS section
const oldCssSectionStart = '/* =========================================================================\n   AURALITE HOME HEADER LOGO & PREMIUM SPLASH SCREEN';
const oldCssSectionEnd = '.auralite-splash-screen.splash-loading .splash-loader-fill {\n    width: 100%;\n}';

const startIdx = css.indexOf(oldCssSectionStart);
const endIdx = css.indexOf(oldCssSectionEnd);

if (startIdx === -1 || endIdx === -1) {
    console.error('Could not find CSS markers in style.css');
    process.exit(1);
}

const newSplashCSS = `/* =========================================================================
   AURALITE HOME HEADER LOGO & PREMIUM SPLASH SCREEN
   ========================================================================= */

.consumer-brand-group#homeBrandHeaderGroup {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 11px !important;
}

.auralite-header-logo-wrap {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    cursor: pointer;
    position: relative;
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.45), 0 0 14px rgba(52, 211, 153, 0.16);
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease;
}

.auralite-header-logo-wrap:hover {
    transform: scale(1.06);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55), 0 0 20px rgba(52, 211, 153, 0.32);
}

.auralite-header-logo-wrap:active {
    transform: scale(0.96);
}

.auralite-header-logo-img {
    width: 38px;
    height: 38px;
    border-radius: 9px;
    display: block;
    object-fit: cover;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5), 0 0 10px rgba(52, 211, 153, 0.2);
}

.consumer-brand-text {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
}

/* Fullscreen Splash Screen */
.auralite-splash-screen {
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: radial-gradient(circle at 50% 45%, #0a2136 0%, #061626 50%, #030a13 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    opacity: 1;
    visibility: visible;
    transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.55s;
}

.auralite-splash-screen.splash-hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: scale(1.035);
}

.splash-ambient-backdrop {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
}

.splash-aura-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(65px);
    opacity: 0.35;
    animation: splashOrbFloat 6s ease-in-out infinite alternate;
}

.splash-aura-orb-1 {
    width: 320px;
    height: 320px;
    background: radial-gradient(circle, rgba(52, 211, 153, 0.25) 0%, transparent 70%);
    top: calc(50% - 200px);
    left: calc(50% - 160px);
}

.splash-aura-orb-2 {
    width: 340px;
    height: 340px;
    background: radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, transparent 70%);
    top: calc(50% - 110px);
    left: calc(50% - 170px);
    animation-delay: -3s;
}

@keyframes splashOrbFloat {
    0% { transform: scale(0.92) translateY(6px); opacity: 0.28; }
    100% { transform: scale(1.08) translateY(-8px); opacity: 0.45; }
}

.splash-center-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 20px;
    max-width: 360px;
    width: 100%;
    animation: splashContentEntrance 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes splashContentEntrance {
    0% { opacity: 0; transform: translateY(12px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
}

.splash-logo-wrapper {
    position: relative;
    width: 100%;
    max-width: 320px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 22px;
}

.splash-brand-image {
    width: 100%;
    max-width: 295px;
    height: auto;
    display: block;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
    filter: drop-shadow(0 0 35px rgba(52, 211, 153, 0.38)) drop-shadow(0 0 15px rgba(56, 189, 248, 0.28));
    animation: splashEmblemBreathe 3s ease-in-out infinite alternate;
}

@keyframes splashEmblemBreathe {
    0% { transform: scale(0.985); }
    100% { transform: scale(1.015); }
}

.splash-brand-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 14px;
    border-radius: 999px;
    background: rgba(52, 211, 153, 0.1);
    border: 1px solid rgba(52, 211, 153, 0.3);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #34d399;
    text-transform: uppercase;
    margin-bottom: 8px;
}

.splash-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 8px #34d399;
}

.splash-brand-subtitle {
    font-size: 13.5px;
    font-weight: 500;
    color: #94a3b8;
    margin: 0 0 26px 0;
    letter-spacing: 0.2px;
    line-height: 1.4;
}

.splash-loader-wrap {
    width: 160px;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.splash-loader-track {
    width: 100%;
    height: 3.5px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 999px;
    overflow: hidden;
    position: relative;
}

.splash-loader-fill {
    width: 0%;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #34d399 0%, #2dd4bf 50%, #38bdf8 100%);
    box-shadow: 0 0 10px rgba(52, 211, 153, 0.7);
    transition: width 1.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.auralite-splash-screen.splash-loading .splash-loader-fill {
    width: 100%;
}`;

// Also remove the extra splash CSS appended earlier if any
const extraMarker = '/* New Auralite Logo Lockup Splash & Header Image */';
let extraIdx = css.indexOf(extraMarker);
if (extraIdx !== -1) {
    css = css.substring(0, extraIdx);
}

css = css.substring(0, startIdx) + newSplashCSS + css.substring(endIdx + oldCssSectionEnd.length);
fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated cleanly.');
