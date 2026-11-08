const fs = require('fs');

console.log('=== Updating style.css for Visualizer Stretching & Compact Suite Header ===');

let css = fs.readFileSync('style.css', 'utf8');

// 1. Update #stickyAnalyzer rules
const stickyAnalyzerRegex = /#stickyAnalyzer\s*\{[^}]*\}/;
if (stickyAnalyzerRegex.test(css)) {
    css = css.replace(stickyAnalyzerRegex, `#stickyAnalyzer {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    height: var(--analyzerH, 180px);
    min-height: 130px;
    max-height: 260px;
    overflow: hidden;
    background: rgba(7, 12, 22, 0.96);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border-cyan);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7);
    padding: 6px 14px 2px 14px;
    display: flex;
    flex-direction: column;
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform, opacity, height;
}`);
    console.log('✓ Updated #stickyAnalyzer with dynamic height and min/max bounds');
}

// 2. Eliminate padding-top transitions during active resizing to prevent blank spaces
const containerRules = `
/* Instant 1:1 synchronization between visualizer and page content */
.container {
    max-width: 1080px;
    margin: 0 auto;
    padding: 10px 16px 80px 16px;
    padding-top: calc(var(--analyzerH, 180px) + 8px);
    transition: none !important;
}

body.visualizer-hidden .container {
    padding-top: 14px !important;
}

/* In Create Mix / Sound Therapy Suite: Hide duplicate top master dock and place modules directly under analyzer */
body.in-therapy-suite .master-audio-dock,
#viewTherapySuite.active ~ .master-audio-dock {
    display: none !important;
}

body.in-therapy-suite .container {
    padding-top: calc(var(--analyzerH, 180px) + 6px) !important;
}

/* Bottom Resize Grip for stretching both visualizer canvases */
.analyzer-bottom-resize-grip {
    flex: none;
    height: 16px;
    margin-top: 2px;
    cursor: row-resize;
    cursor: ns-resize;
    touch-action: none;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    position: relative;
    border-radius: var(--radius-sm);
    background: rgba(15, 23, 42, 0.6);
    border-top: 1px solid rgba(0, 240, 255, 0.2);
    transition: background 0.15s, border-color 0.15s;
}

.analyzer-bottom-resize-grip::before {
    content: '';
    position: absolute;
    inset: -6px 0;
    z-index: 2;
}

.analyzer-bottom-resize-grip:hover,
.analyzer-bottom-resize-grip.is-dragging {
    background: rgba(0, 240, 255, 0.16);
    border-color: var(--primary-cyan);
}

.analyzer-bottom-resize-grip .resize-handle-bar {
    width: 36px;
    height: 4px;
    border-radius: 999px;
    background: #475569;
    transition: background 0.15s, width 0.15s;
}

.analyzer-bottom-resize-grip:hover .resize-handle-bar,
.analyzer-bottom-resize-grip.is-dragging .resize-handle-bar {
    background: var(--primary-cyan);
    width: 54px;
    box-shadow: 0 0 8px var(--primary-cyan);
}

.resize-grip-hint {
    font-size: 8.5px;
    font-weight: 700;
    color: var(--text-muted);
    letter-spacing: 0.6px;
    margin-left: 8px;
    pointer-events: none;
}

/* Compact Suite Header Strip (Clean 34px bar replacing redundant rows) */
.suite-compact-header-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 4px 10px 4px;
    margin-bottom: 6px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.compact-return-btn {
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 700;
    border-radius: 8px;
    background: rgba(30, 41, 59, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #e2e8f0;
    cursor: pointer;
    transition: background 0.15s;
}

.compact-return-btn:hover {
    background: rgba(0, 240, 255, 0.15);
    border-color: rgba(0, 240, 255, 0.35);
    color: #fff;
}

.suite-compact-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
}

.suite-compact-tag {
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: var(--primary-cyan);
    background: rgba(0, 240, 255, 0.12);
    border: 1px solid rgba(0, 240, 255, 0.25);
    padding: 2px 8px;
    border-radius: 999px;
}

.compact-save-btn {
    padding: 5px 12px !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    border-radius: 8px !important;
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(217, 119, 6, 0.35) 100%) !important;
    border: 1px solid rgba(245, 158, 11, 0.45) !important;
    color: #fef08a !important;
    cursor: pointer;
    transition: transform 0.15s, background 0.15s;
}

.compact-save-btn:active {
    transform: scale(0.96);
}
`;

css += '\n' + containerRules;
fs.writeFileSync('style.css', css, 'utf8');
console.log('=== Saved style.css ===');
