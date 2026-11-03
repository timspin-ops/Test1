const fs = require('fs');

console.log('=== Updating js/app.js for Dual Resizing (Splitter + Bottom Stretch Grip) ===');

let appJs = fs.readFileSync('js/app.js', 'utf8');

const oldResizingRegex = /\/\/ 1\. Strictly bounded Draggable separator between Waterfall and Spectrum.*?\/\/ Fullscreen mode handler/s;

const newDualResizingCode = `// 1. Strictly bounded Draggable separator between Waterfall and Spectrum
// PLUS bottom grip to stretch both canvases (hard clamped 130px - 260px)
const FIXED_CHROME_H = 80;

let currentPanelH = parseFloat(localStorage.getItem('tinieAnalyzerH')) || 180;
currentPanelH = Math.max(130, Math.min(260, currentPanelH));
document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);

let availCanvasH = Math.max(50, currentPanelH - FIXED_CHROME_H);
let splitRatio = parseFloat(localStorage.getItem('tinieSplitRatio')) || 0.55;
splitRatio = Math.max(0.25, Math.min(0.75, splitRatio));

function syncCanvasHeights() {
    availCanvasH = Math.max(50, currentPanelH - FIXED_CHROME_H);
    const waterfallH = Math.max(25, Math.round(availCanvasH * splitRatio));
    const spectrumH = Math.max(25, availCanvasH - waterfallH);
    document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(waterfallH)}px\`);
    document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(spectrumH)}px\`);
}
syncCanvasHeights();

// A. Internal separator between Waterfall (#analyzer) and Live Spectrum (#spectrumLine)
if (analyzerSplitGrip && analyzerContainer) {
    analyzerSplitGrip.addEventListener('pointerdown', event => {
        event.preventDefault();
        const startY = event.clientY;
        const startRatio = splitRatio;
        try { analyzerSplitGrip.setPointerCapture(event.pointerId); } catch (_) {}
        analyzerSplitGrip.classList.add('is-dragging');

        const splitHint = document.getElementById('splitGripHint');
        const onMove = moveEvent => {
            const deltaY = moveEvent.clientY - startY;
            const currentAvail = Math.max(50, currentPanelH - FIXED_CHROME_H);
            const deltaRatio = deltaY / currentAvail;
            splitRatio = Math.max(0.2, Math.min(0.8, startRatio + deltaRatio));
            syncCanvasHeights();
            
            const wH = Math.round(currentAvail * splitRatio);
            const sH = Math.round(currentAvail - wH);
            if (splitHint) {
                splitHint.textContent = \`Waterfall \${wH}px ↕ Spectrum \${sH}px\`;
            }
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerSplitGrip.classList.remove('is-dragging');
            if (splitHint) splitHint.textContent = 'Waterfall ↕ Spectrum';
            analyzerSplitGrip.removeEventListener('pointermove', onMove);
            analyzerSplitGrip.removeEventListener('pointerup', onUp);
            analyzerSplitGrip.removeEventListener('pointercancel', onUp);
            try { 
                localStorage.setItem('tinieSplitRatio', String(splitRatio));
            } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        analyzerSplitGrip.addEventListener('pointermove', onMove);
        analyzerSplitGrip.addEventListener('pointerup', onUp);
        analyzerSplitGrip.addEventListener('pointercancel', onUp);
    });
}

// B. Bottom resize grip at bottom of spectrum analyzer (stretches both canvases)
const analyzerBottomResizeGrip = document.getElementById('analyzerResizeGrip');
if (analyzerBottomResizeGrip && analyzerContainer) {
    analyzerBottomResizeGrip.addEventListener('pointerdown', event => {
        event.preventDefault();
        const startY = event.clientY;
        const startTotalH = currentPanelH;
        try { analyzerBottomResizeGrip.setPointerCapture(event.pointerId); } catch (_) {}
        analyzerBottomResizeGrip.classList.add('is-dragging');

        const resizeHint = document.getElementById('resizePanelHint');
        const onMove = moveEvent => {
            const deltaY = moveEvent.clientY - startY;
            currentPanelH = Math.max(130, Math.min(260, startTotalH + deltaY));
            document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);
            syncCanvasHeights();

            if (resizeHint) {
                resizeHint.textContent = \`↕ Total: \${Math.round(currentPanelH)}px (Both Stretched)\`;
            }
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerBottomResizeGrip.classList.remove('is-dragging');
            if (resizeHint) resizeHint.textContent = '↕ DRAG BOTTOM TO STRETCH BOTH';
            analyzerBottomResizeGrip.removeEventListener('pointermove', onMove);
            analyzerBottomResizeGrip.removeEventListener('pointerup', onUp);
            analyzerBottomResizeGrip.removeEventListener('pointercancel', onUp);
            try { 
                localStorage.setItem('tinieAnalyzerH', String(Math.round(currentPanelH)));
            } catch (_) {}
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        analyzerBottomResizeGrip.addEventListener('pointermove', onMove);
        analyzerBottomResizeGrip.addEventListener('pointerup', onUp);
        analyzerBottomResizeGrip.addEventListener('pointercancel', onUp);
    });
}

// Fullscreen mode handler`;

if (oldResizingRegex.test(appJs)) {
    appJs = appJs.replace(oldResizingRegex, newDualResizingCode);
    console.log('✓ Successfully installed coordinated dual resizing (splitter + bottom stretch grip) in app.js');
} else {
    console.log('! Could not match oldResizingRegex in app.js');
}

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
