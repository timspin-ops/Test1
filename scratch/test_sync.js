// Simulate the DOM and functions to test Gamma sync
const jsdom = require('jsdom');
const { JSDOM } = jsdom;
const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { runScripts: "dangerously" });
const window = dom.window;
const document = window.document;

console.log('DOM initialized');
console.log('dockChipGamma:', !!document.getElementById('dockChipGamma'));
console.log('dockStatusGamma:', !!document.getElementById('dockStatusGamma'));
console.log('btnGamma40Start:', !!document.getElementById('btnGamma40Start'));
console.log('btnGamma40Stop:', !!document.getElementById('btnGamma40Stop'));
console.log('btnCardStopGamma40:', !!document.getElementById('btnCardStopGamma40'));
console.log('btnBannerStopGamma40:', !!document.getElementById('btnBannerStopGamma40'));
