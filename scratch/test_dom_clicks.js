const fs = require('fs');

// Create mock window, document, localStorage
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  matchMedia: () => ({ matches: false, addEventListener: () => {} }),
  AudioContext: class {
    constructor() {
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
    }
    createGain() {
      return {
        gain: {
          value: 1,
          setValueAtTime: () => {},
          setTargetAtTime: () => {},
          cancelScheduledValues: () => {},
          exponentialRampToValueAtTime: () => {},
          linearRampToValueAtTime: () => {}
        },
        connect: () => {},
        disconnect: () => {}
      };
    }
    createOscillator() {
      return {
        frequency: { setValueAtTime: () => {} },
        connect: () => {},
        disconnect: () => {},
        start: () => {},
        stop: () => {}
      };
    }
    createBufferSource() {
      return {
        connect: () => {},
        disconnect: () => {},
        start: () => {},
        stop: () => {}
      };
    }
    createBuffer() {
      return {
        getChannelData: () => new Float32Array(100)
      };
    }
  }
};
global.window.webkitAudioContext = global.window.AudioContext;

const store = {};
global.localStorage = {
  getItem: (k) => store[k] || null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};

const elements = {};
function getOrCreate(id) {
  if (!elements[id]) {
    elements[id] = {
      id,
      listeners: {},
      style: {
        setProperty: () => {}
      },
      classList: {
        add: () => {},
        remove: () => {},
        toggle: () => {}
      },
      addEventListener: function(evt, fn) {
        this.listeners[evt] = this.listeners[evt] || [];
        this.listeners[evt].push(fn);
      },
      click: function() {
        if (this.listeners['click']) {
          this.listeners['click'].forEach(fn => fn({ target: this, preventDefault: () => {}, stopPropagation: () => {} }));
        }
      },
      setAttribute: () => {},
      removeAttribute: () => {},
      getAttribute: () => '30',
      querySelector: () => getOrCreate('innerOrb')
    };
  }
  return elements[id];
}

global.document = {
  readyState: 'complete',
  documentElement: {
    style: {
      setProperty: () => {}
    }
  },
  getElementById: (id) => getOrCreate(id),
  querySelector: (sel) => getOrCreate('sel_' + sel),
  querySelectorAll: (sel) => [getOrCreate('testEl')],
  addEventListener: () => {}
};

console.log('Testing gamma-40.js execution with full document mock...');
try {
  const code = fs.readFileSync('js/gamma-40.js', 'utf8');
  eval(code);
  console.log('gamma-40.js evaluated successfully.');
  
  const controller = global.window.Gamma40;
  controller.initUI();
  console.log('initUI completed.');
  
  // Test clicking start button
  console.log('Clicking btnGamma40Start...');
  getOrCreate('btnGamma40Start').click();
  console.log('btnGamma40Start clicked successfully.');

  // Test clicking visual button
  console.log('Clicking btnToggleGamma40Visual...');
  getOrCreate('btnToggleGamma40Visual').click();
  console.log('btnToggleGamma40Visual clicked successfully.');

  // Test clicking notch button
  console.log('Clicking btnToggleGamma40Notch...');
  getOrCreate('btnToggleGamma40Notch').click();
  console.log('btnToggleGamma40Notch clicked (toggled ON). State:', controller.modulator.notchEnabled);
  getOrCreate('btnToggleGamma40Notch').click();
  console.log('btnToggleGamma40Notch clicked (toggled OFF). State:', controller.modulator.notchEnabled);

  // Test starting session then clicking card stop button
  console.log('Starting session and testing btnCardStopGamma40...');
  controller.startSessionActual();
  console.log('Session is running:', controller.session.isRunning);
  getOrCreate('btnCardStopGamma40').click();
  console.log('After clicking btnCardStopGamma40, session is running:', controller.session.isRunning);

  // Test starting session then clicking banner stop button
  console.log('Starting session and testing btnBannerStopGamma40...');
  controller.startSessionActual();
  console.log('Session is running:', controller.session.isRunning);
  getOrCreate('btnBannerStopGamma40').click();
  console.log('After clicking btnBannerStopGamma40, session is running:', controller.session.isRunning);

} catch (err) {
  console.error('ERROR during test execution:', err);
}
