const fs = require('fs');
const { consumerViewsHTML } = require('./prepare_consumer_views');
const { consumerCSS } = require('./prepare_consumer_css');
const { consumerAppJS } = require('./prepare_consumer_app');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

// Ensure body has class "consumer-mode"
if (!html.includes('class="mode-simple consumer-mode"') && !html.includes('class="consumer-mode')) {
    html = html.replace('class="mode-simple"', 'class="mode-simple consumer-mode"');
}

// Add the 4 consumer views right at the start of .container, before viewDashboard
const containerPoint = '<div class="container">\n';
if (!html.includes('id="viewReliefNow"')) {
    html = html.replace(containerPoint, containerPoint + '\n' + consumerViewsHTML + '\n');
    console.log('Inserted consumer views into index.html');
}

// Add return to sanctuary banner in viewPitchMatch & viewTherapySuite
const studioStrip = `
        <!-- Acoustic Studio Return to Sanctuary Banner -->
        <div class="acoustic-studio-top-strip">
            <button type="button" class="btn-return-sanctuary">← Return to Sanctuary</button>
            <span class="studio-badge">🎛 ACOUSTIC STUDIO (ADVANCED)</span>
        </div>
`;

if (!html.includes('class="acoustic-studio-top-strip"')) {
    html = html.replace('<div class="app-view" id="viewPitchMatch">', '<div class="app-view" id="viewPitchMatch">\n' + studioStrip);
    html = html.replace('<div class="app-view" id="viewTherapySuite">', '<div class="app-view" id="viewTherapySuite">\n' + studioStrip);
    console.log('Inserted acoustic studio top strip');
}

// Replace tab bar items in #iosTabBar with the 4 user destinations
const newTabBar = `<!-- iOS Bottom Tab Bar (Approved 4-Tab Navigation) -->
<nav class="ios-tab-bar" id="iosTabBar" role="tablist" aria-label="Main Navigation">
    <button type="button" class="tab-bar-item active" id="btnTabReliefNow" role="tab" aria-selected="true" data-tab-target="viewReliefNow">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
            </svg>
        </span>
        <span class="tab-bar-label">Relief Now</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabSleepBetter" role="tab" aria-selected="false" data-tab-target="viewSleepBetter">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
        </span>
        <span class="tab-bar-label">Sleep Better</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabFindSound" role="tab" aria-selected="false" data-tab-target="viewFindMySound">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
            </svg>
        </span>
        <span class="tab-bar-label">Find My Sound</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabMyProgress" role="tab" aria-selected="false" data-tab-target="viewMyProgress">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 20V10"/>
                <path d="M12 20V4"/>
                <path d="M6 20v-6"/>
            </svg>
        </span>
        <span class="tab-bar-label">My Progress</span>
    </button>
</nav>`;

const tabBarStart = html.indexOf('<nav class="ios-tab-bar"');
if (tabBarStart !== -1) {
    const tabBarEnd = html.indexOf('</nav>', tabBarStart) + 6;
    html = html.substring(0, tabBarStart) + newTabBar + html.substring(tabBarEnd);
    console.log('Updated iosTabBar with the 4 destinations');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html written');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');
if (!css.includes('CONSUMER WELLNESS UX SYSTEM')) {
    css += '\n' + consumerCSS;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('style.css updated with consumer CSS');
}

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

// Update initApp to call initConsumerWellnessSystem()
if (!app.includes('initConsumerWellnessSystem();')) {
    app = app.replace(
        'try { initOnboardingReliefSystem(); } catch(e) { console.error("initOnboardingReliefSystem:", e); }',
        'try { initOnboardingReliefSystem(); } catch(e) { console.error("initOnboardingReliefSystem:", e); }\n    try { initConsumerWellnessSystem(); } catch(e) { console.error("initConsumerWellnessSystem:", e); }'
    );
    console.log('Hooked initConsumerWellnessSystem into initApp()');
}

// Update updateIOSTabBarActiveState in app.js
const oldTabBarStateFn = 'function updateIOSTabBarActiveState(viewId) {';
const newTabBarStateFn = `function updateIOSTabBarActiveState(viewId) {
    if (typeof document === 'undefined') return;
    var tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    var activeTabId = 'btnTabReliefNow';
    if (viewId === 'viewReliefNow' || viewId === 'viewDashboard' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabReliefNow';
    } else if (viewId === 'viewSleepBetter' || viewId === 'viewSleep') {
        activeTabId = 'btnTabSleepBetter';
    } else if (viewId === 'viewFindMySound' || viewId === 'viewPitchMatch') {
        activeTabId = 'btnTabFindSound';
    } else if (viewId === 'viewMyProgress' || viewId === 'viewAssessment' || viewId === 'viewAbout' || viewId === 'viewProfile') {
        activeTabId = 'btnTabMyProgress';
    }

    tabs.forEach(function(tab) {
        var isActive = (tab.id === activeTabId) || (tab.getAttribute('data-tab-target') === viewId);
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    return;
}`;

if (app.includes(oldTabBarStateFn)) {
    const idx = app.indexOf(oldTabBarStateFn);
    const endIdx = app.indexOf('// 2. Guided Matching Wizard Controller', idx);
    app = app.substring(0, idx) + newTabBarStateFn + '\n\n' + app.substring(endIdx);
    console.log('Updated updateIOSTabBarActiveState function in app.js');
}

// Append consumerAppJS to app.js
if (!app.includes('CONSUMER WELLNESS CONTROLLER')) {
    app += '\n' + consumerAppJS;
    console.log('Appended consumerAppJS to app.js');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js written');
