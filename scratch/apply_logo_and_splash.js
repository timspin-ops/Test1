const fs = require('fs');

// Copy SVG logo to www/assets/icons/auralite_logo.svg
if (fs.existsSync('www/assets/icons')) {
    fs.copyFileSync('assets/icons/auralite_logo.svg', 'www/assets/icons/auralite_logo.svg');
    console.log('Copied auralite_logo.svg to www/assets/icons/');
}

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// 1a. Add favicon link in <head>
const headTarget = `<title>Auralite: Acoustic Soundscape & Wellness Companion</title>`;
const headReplacement = `<title>Auralite: Acoustic Soundscape & Wellness Companion</title>
    <link rel="icon" type="image/svg+xml" href="assets/icons/auralite_logo.svg">`;

if (html.includes(headTarget) && !html.includes('auralite_logo.svg')) {
    html = html.replace(headTarget, headReplacement);
}

// 1b. Add Splash Screen right after <body ...>
const bodyTarget = `<body class="mode-simple consumer-mode visualizer-hidden">`;
const splashHTML = `<body class="mode-simple consumer-mode visualizer-hidden">
<!-- =========================================================================
     AURALITE PREMIUM SPLASH SCREEN
     ========================================================================= -->
<div id="auraliteSplashScreen" class="auralite-splash-screen" role="dialog" aria-label="Auralite Welcome Splash Screen">
    <div class="splash-ambient-backdrop">
        <div class="splash-aura-orb splash-aura-orb-1"></div>
        <div class="splash-aura-orb splash-aura-orb-2"></div>
    </div>

    <div class="splash-center-content">
        <div class="splash-logo-stage">
            <div class="splash-ripple-ring splash-ripple-1"></div>
            <div class="splash-ripple-ring splash-ripple-2"></div>
            <div class="splash-ripple-ring splash-ripple-3"></div>
            <div class="splash-emblem-box">
                <svg class="splash-logo-svg" viewBox="0 0 120 120" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <defs>
                        <linearGradient id="splashAuraBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#0f2842"/>
                            <stop offset="55%" stop-color="#071322"/>
                            <stop offset="100%" stop-color="#030811"/>
                        </linearGradient>
                        <linearGradient id="splashAuraBorder" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#34d399" stop-opacity="0.95"/>
                            <stop offset="50%" stop-color="#2dd4bf" stop-opacity="0.55"/>
                            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.9"/>
                        </linearGradient>
                        <linearGradient id="splashAuraWave" x1="16" y1="60" x2="104" y2="60" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#38bdf8"/>
                            <stop offset="32%" stop-color="#2dd4bf"/>
                            <stop offset="50%" stop-color="#d1fae5"/>
                            <stop offset="68%" stop-color="#34d399"/>
                            <stop offset="100%" stop-color="#38bdf8"/>
                        </linearGradient>
                        <radialGradient id="splashCoreGlow" cx="60" cy="56" r="46" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#34d399" stop-opacity="0.34"/>
                            <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.1"/>
                            <stop offset="100%" stop-color="#071220" stop-opacity="0"/>
                        </radialGradient>
                        <filter id="splashSoftGlow" x="-25%" y="-25%" width="150%" height="150%">
                            <feGaussianBlur stdDeviation="3.5" result="blur"/>
                            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
                        </filter>
                    </defs>
                    <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#splashAuraBg)" stroke="url(#splashAuraBorder)" stroke-width="2.5"/>
                    <circle cx="60" cy="56" r="44" fill="url(#splashCoreGlow)"/>
                    <circle cx="60" cy="60" r="37" stroke="url(#splashAuraBorder)" stroke-width="1.2" stroke-opacity="0.35" stroke-dasharray="4 4" class="splash-svg-orbit"/>
                    <circle cx="60" cy="60" r="27" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.22"/>
                    <path d="M32 46 C42 29, 78 29, 88 46" stroke="url(#splashAuraWave)" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.7"/>
                    <path class="splash-svg-wave" d="M21 63 C27 63, 31 63, 35 52 C39 41, 43 37, 47 54 C50 67, 54 71, 60 71 C66 71, 70 67, 73 54 C77 37, 81 41, 85 52 C89 63, 93 63, 99 63" stroke="url(#splashAuraWave)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#splashSoftGlow)"/>
                    <path d="M30 76 C40 76, 45 84, 60 84 C75 84, 80 76, 90 76" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-opacity="0.45"/>
                    <circle cx="60" cy="54" r="4.8" fill="#a7f3d0" filter="url(#splashSoftGlow)" class="splash-svg-pearl"/>
                    <circle cx="60" cy="54" r="2.3" fill="#ffffff"/>
                </svg>
            </div>
        </div>

        <div class="splash-brand-lockup">
            <h1 class="splash-brand-title">Auralite</h1>
            <div class="splash-brand-badge">
                <span class="splash-badge-dot"></span>
                <span>ACOUSTIC COMFORT</span>
            </div>
            <p class="splash-brand-subtitle">Precision-Notched Soundscapes &amp; Neural Calm</p>
        </div>

        <div class="splash-loader-wrap">
            <div class="splash-loader-track">
                <div class="splash-loader-fill" id="splashLoaderFill"></div>
            </div>
        </div>
    </div>
</div>`;

if (!html.includes('id="auraliteSplashScreen"')) {
    if (!html.includes(bodyTarget)) {
        console.error('Could not find bodyTarget in index.html');
        process.exit(1);
    }
    html = html.replace(bodyTarget, splashHTML);
    console.log('Inserted #auraliteSplashScreen into index.html');
}

// 1c. Update Home Screen Header (.consumer-brand-group) to include the Auralite Logo Mark
const oldBrandGroup = `        <div class="consumer-brand-group">
            <h1 class="consumer-logo">Auralite</h1>
            <span class="consumer-tagline">ACOUSTIC COMFORT</span>
        </div>`;

const newBrandGroup = `        <div class="consumer-brand-group" id="homeBrandHeaderGroup" title="Auralite · Acoustic Comfort">
            <div class="auralite-header-logo-wrap" id="btnHeaderLogoSplash" role="button" tabindex="0" aria-label="Auralite Logo">
                <svg class="auralite-header-logo-svg" viewBox="0 0 120 120" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <defs>
                        <linearGradient id="hdrAuraBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#0f2842"/>
                            <stop offset="55%" stop-color="#071322"/>
                            <stop offset="100%" stop-color="#030811"/>
                        </linearGradient>
                        <linearGradient id="hdrAuraBorder" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#34d399" stop-opacity="0.95"/>
                            <stop offset="50%" stop-color="#2dd4bf" stop-opacity="0.55"/>
                            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.9"/>
                        </linearGradient>
                        <linearGradient id="hdrAuraWave" x1="16" y1="60" x2="104" y2="60" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#38bdf8"/>
                            <stop offset="35%" stop-color="#2dd4bf"/>
                            <stop offset="50%" stop-color="#d1fae5"/>
                            <stop offset="65%" stop-color="#34d399"/>
                            <stop offset="100%" stop-color="#38bdf8"/>
                        </linearGradient>
                    </defs>
                    <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#hdrAuraBg)" stroke="url(#hdrAuraBorder)" stroke-width="3.2"/>
                    <circle cx="60" cy="60" r="36" stroke="url(#hdrAuraBorder)" stroke-width="1.4" stroke-opacity="0.32" stroke-dasharray="4 4"/>
                    <path d="M32 46 C42 29, 78 29, 88 46" stroke="url(#hdrAuraWave)" stroke-width="2.6" stroke-linecap="round" stroke-opacity="0.65"/>
                    <path d="M21 63 C27 63, 31 63, 35 52 C39 41, 43 37, 47 54 C50 67, 54 71, 60 71 C66 71, 70 67, 73 54 C77 37, 81 41, 85 52 C89 63, 93 63, 99 63" stroke="url(#hdrAuraWave)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M30 76 C40 76, 45 84, 60 84 C75 84, 80 76, 90 76" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" stroke-opacity="0.45"/>
                    <circle cx="60" cy="54" r="5" fill="#a7f3d0"/>
                    <circle cx="60" cy="54" r="2.4" fill="#ffffff"/>
                </svg>
            </div>
            <div class="consumer-brand-text">
                <h1 class="consumer-logo">Auralite</h1>
                <span class="consumer-tagline">ACOUSTIC COMFORT</span>
            </div>
        </div>`;

if (!html.includes('class="auralite-header-logo-wrap"')) {
    if (!html.includes(oldBrandGroup)) {
        console.error('Could not find oldBrandGroup in index.html');
        process.exit(1);
    }
    html = html.replace(oldBrandGroup, newBrandGroup);
    console.log('Updated Home Screen header with Auralite logo mark.');
}

fs.writeFileSync('index.html', html, 'utf8');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const splashAndLogoCSS = `
/* =========================================================================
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

.auralite-header-logo-svg {
    width: 38px;
    height: 38px;
    display: block;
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
    background: radial-gradient(circle at 50% 40%, #0c1f35 0%, #06101d 48%, #03070e 100%);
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
    filter: blur(60px);
    opacity: 0.45;
    animation: splashOrbFloat 6s ease-in-out infinite alternate;
}

.splash-aura-orb-1 {
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, rgba(52, 211, 153, 0.28) 0%, transparent 70%);
    top: calc(50% - 210px);
    left: calc(50% - 140px);
}

.splash-aura-orb-2 {
    width: 320px;
    height: 320px;
    background: radial-gradient(circle, rgba(56, 189, 248, 0.2) 0%, transparent 70%);
    top: calc(50% - 120px);
    left: calc(50% - 160px);
    animation-delay: -3s;
}

@keyframes splashOrbFloat {
    0% { transform: scale(0.92) translateY(6px); opacity: 0.35; }
    100% { transform: scale(1.08) translateY(-8px); opacity: 0.58; }
}

.splash-center-content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 24px;
    max-width: 340px;
    width: 100%;
    animation: splashContentEntrance 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes splashContentEntrance {
    0% { opacity: 0; transform: translateY(14px) scale(0.95); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
}

.splash-logo-stage {
    position: relative;
    width: 128px;
    height: 128px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
}

.splash-ripple-ring {
    position: absolute;
    border-radius: 34px;
    border: 1px solid rgba(52, 211, 153, 0.26);
    pointer-events: none;
    animation: splashRippleExpand 3.2s cubic-bezier(0.2, 0.6, 0.35, 1) infinite;
}

.splash-ripple-1 {
    width: 96px;
    height: 96px;
    animation-delay: 0s;
}

.splash-ripple-2 {
    width: 96px;
    height: 96px;
    border-color: rgba(56, 189, 248, 0.22);
    animation-delay: 1.05s;
}

.splash-ripple-3 {
    width: 96px;
    height: 96px;
    border-color: rgba(45, 212, 191, 0.18);
    animation-delay: 2.1s;
}

@keyframes splashRippleExpand {
    0% {
        transform: scale(0.95);
        opacity: 0.75;
    }
    100% {
        transform: scale(1.52);
        opacity: 0;
    }
}

.splash-emblem-box {
    position: relative;
    width: 96px;
    height: 96px;
    border-radius: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65), 0 0 28px rgba(52, 211, 153, 0.22);
    animation: splashEmblemBreathe 3s ease-in-out infinite alternate;
}

@keyframes splashEmblemBreathe {
    0% { transform: translateY(2px); box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6), 0 0 22px rgba(52, 211, 153, 0.18); }
    100% { transform: translateY(-3px); box-shadow: 0 18px 42px rgba(0, 0, 0, 0.7), 0 0 34px rgba(56, 189, 248, 0.32); }
}

.splash-svg-orbit {
    transform-origin: 60px 60px;
    animation: splashOrbitSpin 24s linear infinite;
}

@keyframes splashOrbitSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

.splash-svg-pearl {
    animation: splashPearlPulse 1.8s ease-in-out infinite alternate;
}

@keyframes splashPearlPulse {
    0% { opacity: 0.75; transform: scale(0.92); transform-origin: 60px 54px; }
    100% { opacity: 1; transform: scale(1.12); transform-origin: 60px 54px; }
}

.splash-brand-lockup {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 28px;
}

.splash-brand-title {
    font-size: 36px;
    font-weight: 800;
    letter-spacing: -0.8px;
    margin: 0 0 8px 0;
    line-height: 1.08;
    background: linear-gradient(135deg, #ffffff 0%, #e2e8f0 45%, #6ee7b7 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 2px 12px rgba(52, 211, 153, 0.15));
}

.splash-brand-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(52, 211, 153, 0.1);
    border: 1px solid rgba(52, 211, 153, 0.28);
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 1.8px;
    color: #34d399;
    text-transform: uppercase;
    margin-bottom: 10px;
}

.splash-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 8px #34d399;
}

.splash-brand-subtitle {
    font-size: 13px;
    font-weight: 500;
    color: #94a3b8;
    margin: 0;
    letter-spacing: 0.1px;
    line-height: 1.4;
}

.splash-loader-wrap {
    width: 148px;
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
}
`;

if (!css.includes('.auralite-splash-screen')) {
    css += '\n' + splashAndLogoCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('Added splash screen and header logo styles to style.css');
}

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

const splashControllerJS = `
// Auralite Splash Screen & Header Logo Controller
function showAuraliteSplashScreen(durationMs) {
    var splash = document.getElementById('auraliteSplashScreen');
    var fill = document.getElementById('splashLoaderFill');
    if (!splash) return;

    var dur = typeof durationMs === 'number' ? durationMs : 1650;
    splash.classList.remove('splash-hidden', 'splash-loading');
    if (fill) {
        fill.style.transition = 'none';
        fill.style.width = '0%';
    }

    // Trigger fill animation on next frame
    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            if (fill) {
                fill.style.transition = 'width ' + Math.round(dur * 0.85) + 'ms cubic-bezier(0.22, 1, 0.36, 1)';
                fill.style.width = '100%';
            }
            splash.classList.add('splash-loading');
        });
    });

    if (splash._hideTimer) clearTimeout(splash._hideTimer);
    splash._hideTimer = setTimeout(function() {
        dismissAuraliteSplashScreen();
    }, dur);
}

function dismissAuraliteSplashScreen() {
    var splash = document.getElementById('auraliteSplashScreen');
    if (!splash || splash.classList.contains('splash-hidden')) return;
    if (splash._hideTimer) {
        clearTimeout(splash._hideTimer);
        splash._hideTimer = null;
    }
    splash.classList.add('splash-hidden');
}

function initAuraliteSplashScreen() {
    var splash = document.getElementById('auraliteSplashScreen');
    if (splash && !splash.dataset.boundSplash) {
        splash.dataset.boundSplash = 'true';
        // Allow user to tap anywhere on splash screen to dismiss early
        splash.addEventListener('click', function() {
            dismissAuraliteSplashScreen();
        });
        showAuraliteSplashScreen(1700);
    }

    // Tapping the Auralite logo mark in the Home screen header replays the splash screen
    var hdrLogo = document.getElementById('btnHeaderLogoSplash');
    if (hdrLogo && !hdrLogo.dataset.boundSplashTrigger) {
        hdrLogo.dataset.boundSplashTrigger = 'true';
        hdrLogo.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            showAuraliteSplashScreen(1800);
        });
    }
}
window.showAuraliteSplashScreen = showAuraliteSplashScreen;
window.dismissAuraliteSplashScreen = dismissAuraliteSplashScreen;
window.initAuraliteSplashScreen = initAuraliteSplashScreen;
`;

if (!app.includes('function initAuraliteSplashScreen')) {
    const initAppTarget = 'function initApp() {';
    const initAppCall = 'try { initAuraliteSplashScreen(); } catch(e) { console.error("initAuraliteSplashScreen:", e); }';
    app = app.replace(initAppTarget, splashControllerJS + '\n' + initAppTarget + '\n    ' + initAppCall);
    fs.writeFileSync('js/app.js', app, 'utf8');
    console.log('Added initAuraliteSplashScreen to js/app.js');
}
