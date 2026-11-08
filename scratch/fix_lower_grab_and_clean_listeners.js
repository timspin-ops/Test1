const fs = require('fs');

console.log('=== Fixing Visualizer Lower Grab & Cleaning Duplicate Listeners ===');

// 1. UPDATE index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldResizeGripHtml = /<!-- Overall Sticky Panel Resize Grip.*?<div id="analyzerResizeGrip".*?<\/div>\s*<\/div>/s;

const prominentResizeGripHtml = `<!-- Overall Sticky Panel Resize Grip (Stretch Both Canvases with Hard Limits 100px - 220px) -->
    <div id="analyzerResizeGrip" class="analyzer-bottom-resize-grip" role="separator" aria-orientation="horizontal" title="Drag up or down to resize visualizer height (stretches both canvases)">
        <div class="resize-grip-track">
            <span class="resize-grip-badge">PANEL HEIGHT</span>
            <span class="resize-grip-bar"><span class="resize-grip-dots">&bull;&bull;&bull;&bull;</span></span>
            <span class="resize-grip-hint" id="resizePanelHint">&#8597; Drag to Resize Visualizer</span>
        </div>
    </div>
</div>`;

if (oldResizeGripHtml.test(html)) {
    html = html.replace(oldResizeGripHtml, prominentResizeGripHtml);
    console.log('✓ Upgraded analyzerResizeGrip with prominent track, badge and clear touch handle');
} else {
    console.log('! Could not match oldResizeGripHtml in index.html');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('=== Saved index.html ===');

// 2. UPDATE style.css
let css = fs.readFileSync('style.css', 'utf8');

// Replace .analyzer-bottom-resize-grip rules with prominent, un-clippable styles
const bottomGripCssRegex = /\/\* Bottom Resize Grip for stretching both visualizer canvases \*\/.*?\/\* Compact Suite Header Strip/s;

const prominentGripCss = `/* Bottom Resize Grip for stretching both visualizer canvases */
.analyzer-bottom-resize-grip {
    flex: none !important;
    height: 24px !important;
    margin: 2px 0 0 0 !important;
    cursor: row-resize !important;
    cursor: ns-resize !important;
    touch-action: none !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    user-select: none !important;
    position: relative !important;
    z-index: 10 !important;
    border-radius: var(--radius-sm);
    background: rgba(15, 23, 42, 0.95) !important;
    border-top: 1px dashed rgba(245, 158, 11, 0.4) !important;
    border-bottom: 2px solid rgba(0, 240, 255, 0.4) !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6) !important;
    transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.analyzer-bottom-resize-grip::before {
    content: '';
    position: absolute;
    inset: -10px 0;
    z-index: 12;
}

.analyzer-bottom-resize-grip:hover,
.analyzer-bottom-resize-grip.is-dragging {
    background: rgba(245, 158, 11, 0.18) !important;
    border-top-color: #f59e0b !important;
    border-bottom-color: var(--primary-cyan) !important;
    box-shadow: 0 0 16px rgba(245, 158, 11, 0.35) !important;
}

.resize-grip-track {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
    letter-spacing: 0.8px;
    padding: 0 8px;
    pointer-events: none;
}

.resize-grip-badge {
    background: rgba(245, 158, 11, 0.18);
    color: #f59e0b;
    font-size: 9px;
    font-weight: 800;
    padding: 2px 7px;
    border-radius: 999px;
    letter-spacing: 0.5px;
    border: 1px solid rgba(245, 158, 11, 0.35);
}

.analyzer-bottom-resize-grip:hover .resize-grip-badge,
.analyzer-bottom-resize-grip.is-dragging .resize-grip-badge {
    background: #f59e0b;
    color: #0b0f19;
}

.resize-grip-bar {
    width: 48px;
    height: 6px;
    border-radius: var(--radius-pill);
    background: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s, width 0.2s;
}

.resize-grip-dots {
    font-size: 7px;
    letter-spacing: 2px;
    color: #94a3b8;
    line-height: 1;
}

.analyzer-bottom-resize-grip:hover .resize-grip-bar,
.analyzer-bottom-resize-grip.is-dragging .resize-grip-bar {
    background: #f59e0b;
    width: 68px;
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.6);
}

.analyzer-bottom-resize-grip:hover .resize-grip-dots,
.analyzer-bottom-resize-grip.is-dragging .resize-grip-dots {
    color: #0b0f19;
}

.resize-grip-hint {
    font-size: 9.5px;
    font-weight: 700;
    opacity: 0.9;
    color: #e2e8f0;
}

/* Compact Suite Header Strip`;

if (bottomGripCssRegex.test(css)) {
    css = css.replace(bottomGripCssRegex, prominentGripCss);
    console.log('✓ Updated .analyzer-bottom-resize-grip CSS with un-clippable, high-visibility styling');
} else {
    css += '\n' + prominentGripCss;
    console.log('✓ Appended prominentGripCss to style.css');
}

// Make sure #analyzer and #spectrumLine have flex: 1 1 0 !important and min-height: 15px so they NEVER push the bottom handle out
css = css.replace(/#analyzer\s*\{[^}]*\}/g, `#analyzer {
    flex: 1 1 0 !important;
    min-height: 15px !important;
    width: 100%;
    background: #02060d;
    border-radius: var(--radius-sm);
    display: block;
}`);

css = css.replace(/#spectrumLine\s*\{[^}]*\}/g, `#spectrumLine {
    flex: 1 1 0 !important;
    min-height: 15px !important;
    width: 100%;
    background: #02060d;
    border-radius: var(--radius-sm);
    display: block;
}`);

fs.writeFileSync('style.css', css, 'utf8');
console.log('=== Saved style.css ===');

// 3. UPDATE js/app.js
let appJs = fs.readFileSync('js/app.js', 'utf8');

// Remove duplicate initRefinedVisualizerResizing at bottom
const duplicateSection = `// ==========================================================================
// REFINED DUAL VISUALIZER RESIZING CONTROLLER
// Middle grab (#analyzerSplitGrip): ONLY adjusts split junction (Waterfall vs Spectrum)
// Bottom grab (#analyzerResizeGrip): resizes BOTH canvases with hard ceiling (100px - 220px)
// Seamless follow: UI beneath tracks in 1:1 real-time without initial scrolling
// ==========================================================================
(function initRefinedVisualizerResizing() {
    const splitGrip = document.getElementById('analyzerSplitGrip');
    const bottomGrip = document.getElementById('analyzerResizeGrip');
    const container = document.getElementById('stickyAnalyzer');
    if (!container) return;

    const FIXED_CHROME_H = 68; // top bar (26px) + split grip (14px) + labels (14px) + bottom grip (14px)
    let panelH = parseFloat(localStorage.getItem('tinieAnalyzerH')) || 150;
    panelH = Math.max(100, Math.min(220, panelH)); // strict 220px max ceiling
    document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(panelH)}px\`);

    let splitRatio = parseFloat(localStorage.getItem('tinieSplitRatio')) || 0.55;
    splitRatio = Math.max(0.2, Math.min(0.8, splitRatio));

    function syncCanvases() {
        const availH = Math.max(30, panelH - FIXED_CHROME_H);
        const wH = Math.max(15, Math.round(availH * splitRatio));
        const sH = Math.max(15, availH - wH);
        document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(wH)}px\`);
        document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(sH)}px\`);
    }
    syncCanvases();

    // 1. Middle Grab (#analyzerSplitGrip): ONLY adjusts ratio, does NOT change panel height
    if (splitGrip) {
        splitGrip.addEventListener('pointerdown', e => {
            e.preventDefault();
            const startY = e.clientY;
            const startRatio = splitRatio;
            try { splitGrip.setPointerCapture(e.pointerId); } catch (_) {}
            splitGrip.classList.add('is-dragging');

            const hint = document.getElementById('splitGripHint');
            const onMove = me => {
                const deltaY = me.clientY - startY;
                const availH = Math.max(30, panelH - FIXED_CHROME_H);
                splitRatio = Math.max(0.2, Math.min(0.8, startRatio + (deltaY / availH)));
                syncCanvases();
                const curW = Math.round(availH * splitRatio);
                const curS = Math.round(availH - curW);
                if (hint) hint.textContent = \`Waterfall \${curW}px ↕ Spectrum \${curS}px\`;
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                splitGrip.classList.remove('is-dragging');
                if (hint) hint.textContent = 'Waterfall ↕ Spectrum';
                splitGrip.removeEventListener('pointermove', onMove);
                splitGrip.removeEventListener('pointerup', onUp);
                splitGrip.removeEventListener('pointercancel', onUp);
                try { localStorage.setItem('tinieSplitRatio', String(splitRatio)); } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            splitGrip.addEventListener('pointermove', onMove);
            splitGrip.addEventListener('pointerup', onUp);
            splitGrip.addEventListener('pointercancel', onUp);
        });
    }

    // 2. Bottom Grab (#analyzerResizeGrip): resizes BOTH canvases with seamless follow
    if (bottomGrip) {
        bottomGrip.addEventListener('pointerdown', e => {
            e.preventDefault();
            const startY = e.clientY;
            const startH = panelH;
            try { bottomGrip.setPointerCapture(e.pointerId); } catch (_) {}
            bottomGrip.classList.add('is-dragging');

            const hint = document.getElementById('resizePanelHint');
            const onMove = me => {
                const deltaY = me.clientY - startY;
                panelH = Math.max(100, Math.min(220, startH + deltaY));
                document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(panelH)}px\`);
                syncCanvases();
                if (hint) hint.textContent = \`↕ Visualizer: \${Math.round(panelH)}px (Both Stretched)\`;
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                bottomGrip.classList.remove('is-dragging');
                if (hint) hint.textContent = '↕ DRAG BOTTOM TO RESIZE BOTH';
                bottomGrip.removeEventListener('pointermove', onMove);
                bottomGrip.removeEventListener('pointerup', onUp);
                bottomGrip.removeEventListener('pointercancel', onUp);
                try { localStorage.setItem('tinieAnalyzerH', String(Math.round(panelH))); } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            bottomGrip.addEventListener('pointermove', onMove);
            bottomGrip.addEventListener('pointerup', onUp);
            bottomGrip.addEventListener('pointercancel', onUp);
        });
    }
})();`;

if (appJs.includes(duplicateSection)) {
    appJs = appJs.replace(duplicateSection, '');
    console.log('✓ Removed duplicate listener section at bottom of app.js');
}

// Ensure the main controller at lines ~3175 uses 160px default and 220px max ceiling
const mainResizingRegex = /\/\/ 1\. Strictly bounded Draggable separator between Waterfall and Spectrum.*?\/\/ Fullscreen mode handler/s;

const singleAuthoritativeResizerCode = `// 1. Coordinated Dual Visualizer Resizing Controller
// - Middle grab (#analyzerSplitGrip): ONLY adjusts split junction (Waterfall vs Spectrum)
// - Bottom grab (#analyzerResizeGrip): resizes BOTH canvases with hard ceiling (100px - 220px)
// - Seamless follow: content underneath tracks in 1:1 real-time without initial scrolling
const FIXED_CHROME_H = 74; // top bar (26px) + split divider (18px) + labels (16px) + bottom grab (24px)

let currentPanelH = parseFloat(localStorage.getItem('tinieAnalyzerH')) || 160;
currentPanelH = Math.max(100, Math.min(220, currentPanelH)); // strict 220px max ceiling
document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);

let splitRatio = parseFloat(localStorage.getItem('tinieSplitRatio')) || 0.55;
splitRatio = Math.max(0.2, Math.min(0.8, splitRatio));

function syncCanvasHeights() {
    const availCanvasH = Math.max(30, currentPanelH - FIXED_CHROME_H);
    const waterfallH = Math.max(15, Math.round(availCanvasH * splitRatio));
    const spectrumH = Math.max(15, availCanvasH - waterfallH);
    document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(waterfallH)}px\`);
    document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(spectrumH)}px\`);
}
syncCanvasHeights();

// A. Middle Grab (#analyzerSplitGrip): ONLY balances Waterfall (top) vs Spectrum (bottom)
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
            const currentAvail = Math.max(30, currentPanelH - FIXED_CHROME_H);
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

// B. Bottom Grab (#analyzerResizeGrip): resizes BOTH canvases with seamless follow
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
            currentPanelH = Math.max(100, Math.min(220, startTotalH + deltaY));
            document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(currentPanelH)}px\`);
            syncCanvasHeights();

            if (resizeHint) {
                resizeHint.textContent = \`↕ Visualizer: \${Math.round(currentPanelH)}px (Both Canvases)\`;
            }
            if (analyzerResizeHandler) analyzerResizeHandler();
        };

        const onUp = () => {
            analyzerBottomResizeGrip.classList.remove('is-dragging');
            if (resizeHint) resizeHint.textContent = '↕ Drag to Resize Visualizer';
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

if (mainResizingRegex.test(appJs)) {
    appJs = appJs.replace(mainResizingRegex, singleAuthoritativeResizerCode);
    console.log('✓ Successfully installed single authoritative resizer in app.js');
}

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
