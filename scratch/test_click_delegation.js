const fs = require('fs');

const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    const el = {
        id,
        tagName: tag.toUpperCase(),
        style: {
            setProperty: () => {},
            getPropertyValue: () => '',
            display: 'none'
        },
        attributes: {},
        dataset: {},
        classList: {
            add: () => {},
            remove: () => {},
            toggle: () => {},
            contains: () => false
        },
        setAttribute: function(k, v) { this.attributes[k] = v; },
        getAttribute: function(k) { return this.attributes[k] || null; },
        removeAttribute: function(k) { delete this.attributes[k]; },
        hidden: true,
        open: false,
        textContent: '',
        value: '6000',
        checked: false,
        selectedIndex: 0,
        options: [{ text: 'White Noise' }],
        children: [],
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => {},
        querySelector: () => createMockElement('sub_' + Math.random()),
        querySelectorAll: () => [],
        closest: function(sel) {
            const selectors = sel.split(',').map(s => s.trim());
            for (const s of selectors) {
                if (s === '#' + id || s === id || s === '.' + id) return this;
                if (s === '[data-nav]' && this.attributes['data-nav']) return this;
            }
            return null;
        }
    };
    return el;
}

const clickListeners = [];

const mockViews = [
    createMockElement('viewDashboard'),
    createMockElement('viewPitchMatch'),
    createMockElement('viewTherapySuite'),
    createMockElement('viewGamma40')
];

global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: (sel) => {
        if (sel === '.app-view') return mockViews;
        return [];
    },
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: (event, handler) => {
        if (event === 'click') clickListeners.push(handler);
    },
    documentElement: {
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
        }
    },
    body: {
        style: {
            setProperty: () => {},
            getPropertyValue: () => ''
        }
    }
};

global.window = global;
global.window.addEventListener = (event, handler) => {
    if (event === 'click') clickListeners.push(handler);
};
global.window.removeEventListener = () => {};
global.window.scrollTo = () => {};
global.AudioContext = class {};
global.webkitAudioContext = class {};
global.navigator = { userAgent: 'test', vibrate: () => {} };

let lastSwitchedView = null;
global.switchAppView = function(view) {
    lastSwitchedView = view;
};

// Evaluate app.js
const appCode = fs.readFileSync('js/app.js', 'utf8');
eval(appCode);

// Wrap switchAppView to track calls
const originalSwitchAppView = global.switchAppView;
global.switchAppView = function(view, fromBack) {
    lastSwitchedView = view;
    if (typeof originalSwitchAppView === 'function') {
        originalSwitchAppView(view, fromBack);
    }
};

function triggerClick(targetElement, eventTarget) {
    const evt = {
        target: eventTarget || targetElement,
        defaultPrevented: false,
        preventDefault: function() { this.defaultPrevented = true; },
        stopPropagation: function() {}
    };
    clickListeners.forEach((fn, idx) => {
        try {
            fn(evt);
        } catch (e) {
            console.error('Error in listener', idx, e);
        }
    });
}

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

console.log('--- Testing Click Handlers ---');
console.log('clickListeners count:', clickListeners.length);
clickListeners.forEach((fn, idx) => {
    console.log(`Listener ${idx}:`, fn.toString().substring(0, 100));
});

// 1. Click #pitchMatchedSummaryRow
const summaryRow = document.getElementById('pitchMatchedSummaryRow');
triggerClick(summaryRow);
const pitchMatchView = mockViews.find(v => v.id === 'viewPitchMatch');
assert(pitchMatchView.style.display === 'block', 'Clicking pitchMatchedSummaryRow navigates to viewPitchMatch (display: block)');

// 2. Click #hapticCompanionCard
const hapticCard = document.getElementById('hapticCompanionCard');
const hapticBody = document.getElementById('hapticControlsBody');
const hapticSub = document.getElementById('hapticCardSub');
hapticBody.hidden = true;
hapticBody.style.display = 'none';

triggerClick(hapticCard);
assert(hapticBody.hidden === false && hapticBody.style.display === 'block', 'Clicking haptic card expands hapticControlsBody');
assert(hapticSub.textContent.includes('collapse'), 'Subtext updates to collapse');

triggerClick(hapticCard);
assert(hapticBody.hidden === true && hapticBody.style.display === 'none', 'Clicking haptic card again collapses hapticControlsBody');
assert(hapticSub.textContent.includes('expand'), 'Subtext updates to expand');

// 3. Click switch inside haptic card -> should NOT collapse/expand card
const switchEl = document.getElementById('toggleBimodalHaptics');
switchEl.closest = function(sel) {
    if (sel.includes('toggleBimodalHaptics') || sel.includes('switch-control')) return switchEl;
    if (sel.includes('hapticCompanionCard')) return hapticCard;
    return null;
};
hapticBody.hidden = true;
hapticBody.style.display = 'none';
triggerClick(hapticCard, switchEl);
assert(hapticBody.hidden === true, 'Clicking the switch inside haptic card does not toggle body');

// 4. Click #gamma40AudioOptionsHeader
const gammaHeader = document.getElementById('gamma40AudioOptionsHeader');
const gammaBody = document.getElementById('gamma40AudioOptionsBody');
const gammaSub = document.getElementById('gamma40AudioSubtext');
gammaBody.hidden = true;
gammaBody.style.display = 'none';

triggerClick(gammaHeader);
assert(gammaBody.hidden === false && gammaBody.style.display === 'block', 'Clicking gamma40AudioOptionsHeader expands gamma40AudioOptionsBody');
assert(gammaSub.textContent.includes('collapse'), 'Gamma subtext updates to collapse');

triggerClick(gammaHeader);
assert(gammaBody.hidden === true && gammaBody.style.display === 'none', 'Clicking gamma40AudioOptionsHeader again collapses gamma40AudioOptionsBody');
assert(gammaSub.textContent.includes('expand'), 'Gamma subtext updates to expand');

console.log('ALL CLICK DELEGATION TESTS PASSED!');
