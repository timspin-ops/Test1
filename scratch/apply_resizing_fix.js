const fs = require('fs');

const appJsPath = 'js/app.js';
let appJs = fs.readFileSync(appJsPath, 'utf8');

const startTarget = 'function initRefinedVisualizerResizing() {';
const endTarget = 'initRefinedVisualizerResizing();';

const startIdx = appJs.indexOf(startTarget);
const endIdx = appJs.indexOf(endTarget);

if (startIdx === -1 || endIdx === -1) {
    throw new Error('Target not found');
}

const newImplementation = `function initRefinedVisualizerResizing() {
    const FIXED_CHROME_H = 106; // top bar (30px) + split grip (22px) + labels (18px) + bottom grip (26px) + padding (10px)

    const getMinPanelH = () => 130;
    const getMaxPanelH = () => Math.min(Math.round(window.innerHeight * 0.65), 520);

    // Initial panel height: read saved height or default to comfortable 240px
    let savedH = parseFloat(localStorage.getItem('tinieAnalyzerH')) || 240;
    let currentPanelH = Math.max(getMinPanelH(), Math.min(getMaxPanelH(), savedH));
    document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);

    let splitRatio = parseFloat(localStorage.getItem('tinieSplitRatio')) || 0.58;
    splitRatio = Math.max(0.15, Math.min(0.85, splitRatio));

    function syncCanvasHeights() {
        const availCanvasH = Math.max(40, currentPanelH - FIXED_CHROME_H);
        const waterfallH = Math.max(20, Math.round(availCanvasH * splitRatio));
        const spectrumH = Math.max(20, availCanvasH - waterfallH);
        document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(waterfallH)}px\`);
        document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(spectrumH)}px\`);
        document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);
    }
    syncCanvasHeights();

    // A. Middle Grab (#analyzerSplitGrip): ONLY balances Waterfall (top) vs Spectrum (bottom)
    const splitGrip = document.getElementById('analyzerSplitGrip');
    if (splitGrip) {
        splitGrip.addEventListener('pointerdown', event => {
            event.preventDefault();
            const startY = event.clientY;
            const startRatio = splitRatio;
            try { splitGrip.setPointerCapture(event.pointerId); } catch (_) {}
            splitGrip.classList.add('is-dragging');

            const splitHint = document.getElementById('splitGripHint');
            const onMove = moveEvent => {
                const deltaY = moveEvent.clientY - startY;
                const currentAvail = Math.max(40, currentPanelH - FIXED_CHROME_H);
                const deltaRatio = deltaY / currentAvail;
                splitRatio = Math.max(0.15, Math.min(0.85, startRatio + deltaRatio));
                syncCanvasHeights();
                
                const wH = Math.round(currentAvail * splitRatio);
                const sH = Math.round(currentAvail - wH);
                if (splitHint) {
                    splitHint.textContent = \`Waterfall \${wH}px ↕ Spectrum \${sH}px\`;
                }
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                splitGrip.classList.remove('is-dragging');
                if (splitHint) splitHint.textContent = 'Waterfall ↕ Spectrum';
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                try { 
                    localStorage.setItem('tinieSplitRatio', String(splitRatio));
                } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            window.addEventListener('pointermove', onMove, { passive: false });
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        });
    }

    // B. Bottom Grab (#analyzerResizeGrip): Resizes BOTH canvases (stretches visualizer down/up)
    const bottomGrip = document.getElementById('analyzerResizeGrip');
    if (bottomGrip) {
        bottomGrip.addEventListener('pointerdown', event => {
            event.preventDefault();
            const startY = event.clientY;
            const startTotalH = currentPanelH;
            const maxH = getMaxPanelH();
            const minH = getMinPanelH();
            try { bottomGrip.setPointerCapture(event.pointerId); } catch (_) {}
            bottomGrip.classList.add('is-dragging');

            const resizeHint = document.getElementById('resizePanelHint');
            const onMove = moveEvent => {
                const deltaY = moveEvent.clientY - startY;
                currentPanelH = Math.max(minH, Math.min(maxH, startTotalH + deltaY));
                syncCanvasHeights();

                if (resizeHint) {
                    resizeHint.textContent = \`↕ Visualizer: \${Math.round(currentPanelH)}px\`;
                }
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                bottomGrip.classList.remove('is-dragging');
                if (resizeHint) resizeHint.textContent = '↕ Drag to Resize Visualizer';
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onUp);
                try { 
                    localStorage.setItem('tinieAnalyzerH', String(Math.round(currentPanelH)));
                } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            window.addEventListener('pointermove', onMove, { passive: false });
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
        });
    }
}
`;

appJs = appJs.slice(0, startIdx) + newImplementation + appJs.slice(endIdx + 'initRefinedVisualizerResizing();'.length);
fs.writeFileSync(appJsPath, appJs, 'utf8');
console.log('Successfully updated initRefinedVisualizerResizing in js/app.js');
