const fs = require('fs');

console.log('=== TEST: 3D NEURAL TENDRILS & SYNAPTIC DEMODULATION VISUALIZER ===');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const appCode = fs.readFileSync('js/app.js', 'utf8');

function assert(cond, msg) {
    if (!cond) {
        console.error('FAIL:', msg);
        process.exit(1);
    }
    console.log('PASS:', msg);
}

// 1. Verify index.html markup & style.css rules (3D Neural off by default in UI, code preserved, Waterfall + Spectrum active)
assert(html.includes('id="neuralTendrilsCanvas"'), 'index.html preserves #neuralTendrilsCanvas in DOM');
assert(html.includes('<div id="neuralVisualizerWrap" class="neural-visualizer-wrap" hidden>'), 'index.html has #neuralVisualizerWrap hidden by default');
assert(html.includes('id="vizModeGroup" role="group" aria-label="Visualizer Mode" hidden'), 'index.html hides #vizModeGroup by default');
assert(html.includes('id="vizCameraModeBtn"') && html.includes('hidden'), 'index.html hides #vizCameraModeBtn by default');
assert(html.includes('id="spectrumLine"'), 'index.html preserves #spectrumLine (Live Dual-Trace Spectrum)');
assert(html.includes('<canvas id="analyzer" width="1600" height="140" aria-label="Waterfall spectrogram"></canvas>'), 'index.html shows #analyzer waterfall by default (no viz-waterfall-hidden class)');
assert(css.includes('#neuralTendrilsCanvas') && css.includes('.viz-mode-btn.active'), 'style.css preserves 3D Neural Visualizer and mode pill styles');

// 2. Build mock DOM environment for runtime verification
const domElements = {};
const canvasDrawTracker = { strokes: 0, fills: 0, arcs: 0, ellipses: 0, quads: 0, texts: [] };

function createMockElement(id, tag = 'div') {
    const classes = new Set();
    if (id === 'analyzer') classes.add('viz-waterfall-hidden');
    return {
        id,
        tagName: tag.toUpperCase(),
        clientWidth: 1200,
        clientHeight: 165,
        width: 1200,
        height: 165,
        style: { setProperty: () => {}, getPropertyValue: () => '', display: '' },
        attributes: {},
        dataset: {},
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            toggle: (c, force) => {
                if (force === undefined) {
                    if (classes.has(c)) classes.delete(c);
                    else classes.add(c);
                } else if (force) {
                    classes.add(c);
                } else {
                    classes.delete(c);
                }
            },
            contains: (c) => classes.has(c)
        },
        setAttribute: function(k, v) { this.attributes[k] = v; },
        getAttribute: function(k) { return this.attributes[k] || null; },
        removeAttribute: function(k) { delete this.attributes[k]; },
        hidden: false,
        open: false,
        textContent: '',
        innerHTML: '',
        value: '6000',
        checked: false,
        selectedIndex: 0,
        options: [{ text: 'Pink Noise' }],
        children: [],
        listeners: {},
        appendChild: () => {},
        addEventListener: function(ev, fn) {
            if (!this.listeners[ev]) this.listeners[ev] = [];
            this.listeners[ev].push(fn);
        },
        removeEventListener: () => {},
        click: function() {
            (this.listeners['click'] || []).forEach(fn => fn({ currentTarget: this, target: this, preventDefault: () => {}, stopPropagation: () => {} }));
        },
        dispatchEvent: () => {},
        querySelector: () => createMockElement('sub_' + Math.random()),
        querySelectorAll: function(sel) {
            if (this.id === 'vizModeGroup' && sel === '.viz-mode-btn') {
                return [domElements['btnModeNeural'], domElements['btnModeHybrid'], domElements['btnModeWaterfall']];
            }
            return [];
        },
        getContext: function() {
            const isNeural = this.id === 'neuralTendrilsCanvas';
            return {
                fillRect: () => { if (isNeural) canvasDrawTracker.fills++; },
                clearRect: () => {},
                beginPath: () => {},
                closePath: () => {},
                save: () => {},
                restore: () => {},
                fillText: (t) => { if (isNeural) canvasDrawTracker.texts.push(t); },
                strokeText: () => {},
                setLineDash: () => {},
                measureText: () => ({ width: 40 }),
                strokeRect: () => {},
                moveTo: () => {},
                lineTo: () => {},
                quadraticCurveTo: () => { if (isNeural) canvasDrawTracker.quads++; },
                stroke: () => { if (isNeural) canvasDrawTracker.strokes++; },
                fill: () => { if (isNeural) canvasDrawTracker.fills++; },
                arc: () => { if (isNeural) canvasDrawTracker.arcs++; },
                ellipse: () => { if (isNeural) canvasDrawTracker.ellipses++; },
                createLinearGradient: (x0, y0, x1, y1) => {
                    if ([x0, y0, x1, y1].some(v => !Number.isFinite(v))) {
                        throw new Error(`Non-finite createLinearGradient args: ${[x0, y0, x1, y1].join(', ')}`);
                    }
                    return { addColorStop: () => {} };
                },
                createRadialGradient: (x0, y0, r0, x1, y1, r1) => {
                    if ([x0, y0, r0, x1, y1, r1].some(v => !Number.isFinite(v))) {
                        throw new Error(`Non-finite createRadialGradient args: ${[x0, y0, r0, x1, y1, r1].join(', ')}`);
                    }
                    return { addColorStop: () => {} };
                },
                getImageData: () => ({ data: new Uint8ClampedArray(4) }),
                createImageData: () => ({ data: new Uint8ClampedArray(4) }),
                putImageData: () => {},
                drawImage: () => {}
            };
        },
        closest: () => null
    };
}

global.localStorage = {
    storage: {},
    getItem: function(k) { return this.storage[k] || null; },
    setItem: function(k, v) { this.storage[k] = String(v); },
    removeItem: function(k) { delete this.storage[k]; }
};

global.document = {
    getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement(id);
        return domElements[id];
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: (tag) => createMockElement('dyn_' + Math.random(), tag),
    addEventListener: () => {},
    documentElement: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false }
    },
    body: {
        style: { setProperty: () => {}, getPropertyValue: () => '' },
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false }
    }
};

// Pre-populate mode buttons
domElements['btnModeNeural'] = createMockElement('btnModeNeural', 'button');
domElements['btnModeNeural'].setAttribute('data-viz-mode', 'neural');
domElements['btnModeHybrid'] = createMockElement('btnModeHybrid', 'button');
domElements['btnModeHybrid'].setAttribute('data-viz-mode', 'hybrid');
domElements['btnModeWaterfall'] = createMockElement('btnModeWaterfall', 'button');
domElements['btnModeWaterfall'].setAttribute('data-viz-mode', 'waterfall');
domElements['vizCameraModeText'] = createMockElement('vizCameraModeText', 'span');
domElements['vizCameraModeText'].textContent = 'Cam: Follow Tendrils';

global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};
global.window.scrollTo = () => {};
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};
global.AudioContext = class {};
global.webkitAudioContext = class {};
global.navigator = { userAgent: 'test', vibrate: () => {} };
global.audio = {
    isStarted: true,
    updateNotchFrequencies: () => {},
    startNoise: () => {},
    stopNoise: () => {},
    startPitchTone: () => {},
    stopPitchTone: () => {},
    stopHarmonic: () => {},
    updateHarmonicParams: () => {},
    stopBinaural: () => {},
    stopCR: () => {},
    stopCRTherapy: () => {},
    stopAll: () => {},
    init: () => {}
};

eval(appCode);
initNeuralVisualizerControls();

// 3. Test Mode Switching ([ 3D Neural | All 3 | Waterfall ])
const wrap = document.getElementById('neuralVisualizerWrap');
const wf = document.getElementById('analyzer');

domElements['btnModeHybrid'].click();
assert(!wrap.hidden && !wf.classList.contains('viz-waterfall-hidden'), 'Hybrid ("All 3") mode displays both 3D Neural and Waterfall + Spectrum');

domElements['btnModeWaterfall'].click();
assert(wrap.hidden && !wf.classList.contains('viz-waterfall-hidden'), 'Waterfall mode hides 3D Neural and displays Waterfall + Spectrum');

domElements['btnModeNeural'].click();
assert(!wrap.hidden && wf.classList.contains('viz-waterfall-hidden'), '3D Neural mode displays 3D Neural + Spectrum and hides Waterfall');

// 4. Test Camera Mode Cycling
const camBtn = document.getElementById('vizCameraModeBtn');
const camTxt = document.getElementById('vizCameraModeText');
assert(camTxt.textContent === 'Cam: Follow Tendrils', 'Default camera mode is Cam: Follow Tendrils');
camBtn.click();
assert(camTxt.textContent === 'Cam: Chase Sparks', 'Cycles to Cam: Chase Sparks');
camBtn.click();
assert(camTxt.textContent === 'Cam: Notch & Neurons', 'Cycles to Cam: Notch & Neurons');
camBtn.click();
assert(camTxt.textContent === 'Cam: Cinematic Orbit', 'Cycles to Cam: Cinematic Orbit');
camBtn.click();
assert(camTxt.textContent === 'Cam: Follow Tendrils', 'Cycles back to Cam: Follow Tendrils');

// 5. Test 3D Rendering with High-Freq Binaural (40Hz Gamma), CR Demodulation, and Matched Notch
document.getElementById('masterBinauralToggle').checked = true;
document.getElementById('binauralBeatFreq').value = 'gamma';
document.getElementById('masterTherapyToggle').checked = true;
document.getElementById('masterNoiseToggle').checked = true;
document.getElementById('notchEnabled').checked = true;
document.getElementById('noiseType').value = 'violet';

// Mark tone 0 as matched at 6400 Hz
toneSlots[0].frequency = 6400;
toneSlots[0].matched = true;
primaryToneMatched = true;

const specL = new Float32Array(600).fill(0.45);
const specR = new Float32Array(600).fill(0.50);

// Frame 0 with undefined timestamp (simulates initial synchronous invocation)
renderNeuralTendrilsVisualizer(undefined, {
    spectrumPoints: specL,
    spectrumPointsR: specR,
    spectrumPeak: 0.6,
    targets: [{ frequency: 6400, label: 'MATCH', color: '#00f0ff' }],
    targetFrequencies: [6400],
    minFreq: 1400,
    maxFreq: 11400,
    frequencySpan: 10000,
    noiseActive: true,
    notchActive: true,
    crActive: true,
    gammaActive: false
});

for (let f = 1; f <= 25; f++) {
    renderNeuralTendrilsVisualizer(f * 30, {
        spectrumPoints: specL,
        spectrumPointsR: specR,
        spectrumPeak: 0.6,
        targets: [{ frequency: 6400, label: 'MATCH', color: '#00f0ff' }],
        targetFrequencies: [6400],
        minFreq: 1400,
        maxFreq: 11400,
        frequencySpan: 10000,
        noiseActive: true,
        notchActive: true,
        crActive: true,
        gammaActive: false
    });
}

assert(canvasDrawTracker.strokes > 800, `Rendered 3D Tendrils, Sparks & Demodulation rings (${canvasDrawTracker.strokes} stroke calls)`);
assert(canvasDrawTracker.quads > 500, `Rendered smooth 3D spline curves (${canvasDrawTracker.quads} quadraticCurveTo calls)`);
assert(canvasDrawTracker.arcs > 400, `Rendered 3D Cortical Neurons, Sparks & Notch Sanctuary (${canvasDrawTracker.arcs} arc calls)`);
assert(canvasDrawTracker.ellipses >= 25, `Rendered 3D perspective Notch & Demodulation rings (${canvasDrawTracker.ellipses} ellipse calls)`);
assert(canvasDrawTracker.texts.some(t => t.includes('6.40 kHz NOTCH VOID')), 'Rendered 3D Notch Sanctuary Void frequency badge at 6.40 kHz');

const hudBadge = document.getElementById('neuralHudModeBadge').textContent;
const hudTel = document.getElementById('neuralHudTelemetry').textContent;
assert(hudBadge === 'CR Synaptic Demodulation', `HUD Badge displays "${hudBadge}"`);
assert(hudTel.includes('Ultraviolet Cortical Mesh') && hudTel.includes('Notch: 6400Hz') && hudTel.includes('Sparks: 40Hz') && hudTel.includes('4-Tone Demod Active'), `HUD Telemetry displays "${hudTel}"`);

console.log('\n✓ ALL 3D NEURAL TENDRILS VISUALIZER TESTS PASSED SUCCESSFULLY!');
