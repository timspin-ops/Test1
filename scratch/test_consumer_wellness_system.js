const fs = require('fs');

console.log('=== TEST: CONSUMER WELLNESS SYSTEM (4 PRIMARY DESTINATIONS) ===');

const html = fs.readFileSync('index.html', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Static HTML Checks
console.log('\n--- 1. Testing index.html 4 Destination Structure ---');
assert(html.includes('id="viewReliefNow"'), 'Destination 1: viewReliefNow exists');
assert(html.includes('id="viewSleepBetter"'), 'Destination 2: viewSleepBetter exists');
assert(html.includes('id="viewFindMySound"'), 'Destination 3: viewFindMySound exists');
assert(html.includes('id="viewMyProgress"'), 'Destination 4: viewMyProgress exists');

assert(html.includes('id="btnTabReliefNow"'), 'Tab 1: btnTabReliefNow exists');
assert(html.includes('id="btnTabSleepBetter"'), 'Tab 2: btnTabSleepBetter exists');
assert(html.includes('id="btnTabFindSound"'), 'Tab 3: btnTabFindSound exists');
assert(html.includes('id="btnTabMyProgress"'), 'Tab 4: btnTabMyProgress exists');

assert(html.includes('id="btnHearthRelief"'), 'The Breathing Hearth button exists');
assert(html.includes('id="btnStartSleepBetter"'), 'Sleep Better Hearth button exists');
assert(html.includes('id="btnSaveConsumerProfile"'), 'Find My Sound Save Profile button exists');
assert(html.includes('id="btnOpenAcousticStudio"'), 'Gateway to Acoustic Studio exists');
assert(html.includes('class="btn-return-sanctuary"'), 'Return to Sanctuary button exists');

// 2. Beginner Screen Tone Vocabulary Check
console.log('\n--- 2. Checking Zero Hz & Clean Vocabulary on Beginner Surfaces ---');
const findSoundIdx = html.indexOf('id="viewFindMySound"');
const findSoundEnd = html.indexOf('id="viewMyProgress"');
const findSoundSnippet = html.substring(findSoundIdx, findSoundEnd);

assert(!findSoundSnippet.includes('Hz'), 'viewFindMySound does NOT expose Hz numbers to beginners');
assert(!findSoundSnippet.includes('Frequency:'), 'viewFindMySound does NOT expose technical Frequency label');
assert(!findSoundSnippet.includes('Q-Factor'), 'viewFindMySound does NOT expose Q-Factor');
assert(findSoundSnippet.includes('Clean Whistle'), 'Metaphor Clean Whistle present');
assert(findSoundSnippet.includes('Soft Static / Hiss'), 'Metaphor Soft Static present');
assert(findSoundSnippet.includes('Electric Ringing'), 'Metaphor Electric Ringing present');
assert(findSoundSnippet.includes('Deep Humming Drone'), 'Metaphor Deep Humming present');

// 3. Dynamic Logic & State Transition Checks
console.log('\n--- 3. Testing Dynamic Logic in js/app.js ---');
const storage = {};
global.localStorage = {
    getItem: (k) => storage[k] || null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
};

const domElements = {};
function createMockElement(id, tag = 'div') {
    const classes = new Set();
    const attrs = {};
    return {
        id,
        tagName: tag.toUpperCase(),
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            toggle: (c, v) => { if (v !== undefined) { v ? classes.add(c) : classes.delete(c); } else { classes.has(c) ? classes.delete(c) : classes.add(c); } },
            contains: (c) => classes.has(c)
        },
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

const bodyMock = createMockElement('body', 'body');
global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: (sel) => {
        if (sel === '.tab-bar-item') {
            return [
                document.getElementById('btnTabReliefNow'),
                document.getElementById('btnTabSleepBetter'),
                document.getElementById('btnTabFindSound'),
                document.getElementById('btnTabMyProgress')
            ];
        }
        return [];
    },
    querySelector: () => createMockElement('sub_' + Math.random()),
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: { style: { setProperty: () => {}, getPropertyValue: () => '' } },
    body: bodyMock
};

global.window = global;
global.window.addEventListener = () => {};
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

const appCode = fs.readFileSync('js/app.js', 'utf8');
eval(appCode);

assert(typeof global.initConsumerWellnessSystem === 'function', 'initConsumerWellnessSystem exists');
assert(typeof global.openAcousticStudio === 'function', 'openAcousticStudio exists');
assert(typeof global.closeAcousticStudio === 'function', 'closeAcousticStudio exists');
assert(typeof global.saveConsumerSoundProfile === 'function', 'saveConsumerSoundProfile exists');

// Test Tab Bar state switching across the 4 destinations
global.updateIOSTabBarActiveState('viewReliefNow');
assert(document.getElementById('btnTabReliefNow').classList.contains('active'), 'Relief Now tab active on viewReliefNow');

global.updateIOSTabBarActiveState('viewSleepBetter');
assert(document.getElementById('btnTabSleepBetter').classList.contains('active'), 'Sleep Better tab active on viewSleepBetter');

global.updateIOSTabBarActiveState('viewFindMySound');
assert(document.getElementById('btnTabFindSound').classList.contains('active'), 'Find My Sound tab active on viewFindMySound');

global.updateIOSTabBarActiveState('viewMyProgress');
assert(document.getElementById('btnTabMyProgress').classList.contains('active'), 'My Progress tab active on viewMyProgress');

// Test Save Consumer Sound Profile
global.consumerState.tuningChar = 'ringing';
global.consumerState.tuningFreq = 7800;
global.saveConsumerSoundProfile();

assert(global.toneSlots[0].frequency === 7800, 'Tone slot 0 saved with frequency 7800');
assert(global.toneSlots[0].matched === true, 'Tone slot 0 marked as matched');

// Test Open and Close Acoustic Studio
global.openAcousticStudio();
assert(document.body.classList.contains('in-acoustic-studio'), 'Body has in-acoustic-studio class when opened');
assert(!document.body.classList.contains('consumer-mode'), 'Body does NOT have consumer-mode when in studio');

global.closeAcousticStudio();
assert(document.body.classList.contains('consumer-mode'), 'Body restored to consumer-mode when closed');
assert(!document.body.classList.contains('in-acoustic-studio'), 'Body in-acoustic-studio removed');

console.log('\n✓ ALL CONSUMER WELLNESS SYSTEM VERIFICATIONS PASSED (100%)!');
