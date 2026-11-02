const fs = require('fs');
const path = require('path');

// Let's create a full DOM and AudioContext mock to run app.js or audio-engine.js
class MockParam {
    constructor(val = 0) {
        this.value = val;
    }
    setValueAtTime(v, t) { this.value = v; }
    linearRampToValueAtTime(v, t) { this.value = v; }
    cancelScheduledValues(t) {}
    setTargetAtTime(v, t, tc) { this.value = v; }
}

class MockNode {
    constructor(type = 'node') {
        this.type = type;
        this.connectedTo = [];
        this.gain = new MockParam(1);
        this.pan = new MockParam(0);
        this.frequency = new MockParam(440);
        this.Q = new MockParam(1);
    }
    connect(dest) {
        this.connectedTo.push(dest);
    }
    disconnect() {
        this.connectedTo = [];
    }
    start(t) { this.started = true; this.startTime = t; }
    stop(t) { this.stopped = true; this.stopTime = t; }
}

class MockAudioContext {
    constructor() {
        this.currentTime = 0;
        this.sampleRate = 48000;
        this.state = 'running';
        this.destination = new MockNode('destination');
    }
    createGain() { return new MockNode('gain'); }
    createOscillator() { return new MockNode('oscillator'); }
    createStereoPanner() { return new MockNode('panner'); }
    createDynamicsCompressor() {
        const c = new MockNode('compressor');
        c.threshold = new MockParam(-18);
        c.knee = new MockParam(12);
        c.ratio = new MockParam(8);
        c.attack = new MockParam(0.004);
        c.release = new MockParam(0.18);
        return c;
    }
    createAnalyser() { 
        const a = new MockNode('analyser');
        a.fftSize = 256;
        a.getByteFrequencyData = (arr) => arr.fill(50);
        return a;
    }
    createBiquadFilter() { return new MockNode('filter'); }
    createChannelSplitter() { return new MockNode('splitter'); }
    createBufferSource() { return new MockNode('bufferSource'); }
    createBuffer() { return {}; }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
}

class MockAudio {
    constructor() { this.paused = true; this.volume = 1; }
    play() { return Promise.resolve(); }
    pause() {}
}

const engineCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'audio-engine.js'), 'utf8');
const fn = new Function('window', 'document', 'Audio', 'AudioContext', 'webkitAudioContext', 'setTimeout', 'clearTimeout', 'triggerBimodalHaptic', 'drawSpectrumAnalyzer', 'console',
    engineCode + '; return TinnitusAudioEngine;'
);

const windowObj = { AudioContext: MockAudioContext, webkitAudioContext: MockAudioContext };
const AudioEngine = fn(windowObj, {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => []
}, MockAudio, MockAudioContext, MockAudioContext, setTimeout, clearTimeout, () => {}, () => {}, console);

const engine = new AudioEngine();
engine.init();

console.log('Engine initialized.');
console.log('isStarted:', engine.isStarted);
console.log('crSubmaster:', !!engine.crSubmaster);
console.log('crAnalyser:', !!engine.crAnalyser);
console.log('masterVolume:', !!engine.masterVolume);

// Now test calling startCRTherapy
const freqs = [6000];
const range = 0.5;
const vol = 0.5;
const durationSettings = { mode: 'fixed', fixed: 2, min: 0.5, max: 2.5 };
const options = { voiceCount: 1, sweepDirection: 'random', tonePans: [0], notchOctaves: 0.1667 };

engine.startCRTherapy(freqs, range, vol, durationSettings, options);

console.log('After startCRTherapy:');
console.log('crFrequencies:', engine.crFrequencies);
console.log('crOscs count:', engine.crOscs.length);
if (engine.crOscs.length > 0) {
    const v = engine.crOscs[0];
    console.log('Osc started?', v.osc.started, 'freq:', v.osc.frequency.value);
    console.log('Gain level:', v.gain.gain.value);
    console.log('Panner connected to:', v.panner.connectedTo.map(n => n.type));
}
