const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');

const storage = {};
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const domElements = {};
function createMockElement(id, tag = 'div') {
    const classes = new Set();
    const attrs = { hidden: '' };
    return {
        id,
        tagName: tag.toUpperCase(),
        style: { setProperty: () => {}, getPropertyValue: () => '', display: 'none' },
        classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), toggle: () => {}, contains: () => false },
        setAttribute: (k, v) => { attrs[k] = String(v); },
        getAttribute: (k) => attrs[k] || null,
        removeAttribute: (k) => { delete attrs[k]; },
        hasAttribute: (k) => attrs[k] !== undefined,
        textContent: '',
        value: '65',
        addEventListener: () => {},
        querySelectorAll: () => [],
        querySelector: () => createMockElement('sub_' + Math.random()),
        appendChild: () => {}
    };
}

global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => createMockElement('sub_' + Math.random()),
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: { style: { setProperty: () => {}, getPropertyValue: () => '' } },
    body: createMockElement('body', 'body')
};
global.window = global;
global.window.addEventListener = () => {};
global.addEventListener = () => {};
global.audio = {
    isStarted: true,
    ensureRunning: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    startNoise: () => {},
    stopNoise: () => {},
    stopAll: () => {},
    updateNotchFrequencies: () => {}
};

eval(app);

console.log('Before play, bar has hidden:', document.getElementById('consumerNowPlayingBar').hasAttribute('hidden'));
global.playAtmosphereWithNotch('forest');
console.log('After play, bar has hidden:', document.getElementById('consumerNowPlayingBar').hasAttribute('hidden'));
console.log('Bar display:', document.getElementById('consumerNowPlayingBar').style.display);
console.log('Title text:', document.getElementById('nowPlayingTitle').textContent);
console.log('Current state:', global.currentNowPlayingState);
