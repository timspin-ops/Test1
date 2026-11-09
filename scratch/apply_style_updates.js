const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

// 1. Sticky Analyzer padding
const t1 = 'padding: max(env(safe-area-inset-top, 0px), 50px) 14px 4px 14px;';
const r1 = 'padding: calc(max(env(safe-area-inset-top, 0px), 54px) + 8px) 14px 4px 14px;';
if (!css.includes(t1)) throw new Error('t1 not found');
css = css.replace(t1, r1);

// 2. Consumer header bar
const t2 = 'padding: calc(env(safe-area-inset-top, 0px) + 14px) 4px 18px 4px;';
const r2 = 'padding: calc(max(env(safe-area-inset-top, 0px), 54px) + 8px) 4px 18px 4px;';
if (!css.includes(t2)) throw new Error('t2 not found');
css = css.replace(t2, r2);

// 3. Body visualizer-hidden container at line 16136
const t3 = `body.visualizer-hidden .container {
    padding-top: 14px !important;
}`;
const r3 = `body.visualizer-hidden .container {
    padding-top: calc(max(env(safe-area-inset-top, 0px), 54px) + 8px) !important;
}`;
if (!css.includes(t3)) throw new Error('t3 not found');
css = css.replace(t3, r3);

// 4. Body visualizer-hidden container variants at line 16429
const t4 = `body.visualizer-hidden .container,
body.visualizer-hidden.in-therapy-suite .container,
body.visualizer-hidden.in-acoustic-studio .container,
body.visualizer-hidden.in-pitch-match .container {
    padding-top: 14px !important;
}`;
const r4 = `body.visualizer-hidden .container,
body.visualizer-hidden.in-therapy-suite .container,
body.visualizer-hidden.in-acoustic-studio .container,
body.visualizer-hidden.in-pitch-match .container {
    padding-top: calc(max(env(safe-area-inset-top, 0px), 54px) + 8px) !important;
}`;
if (!css.includes(t4)) throw new Error('t4 not found');
css = css.replace(t4, r4);

// 5. Library header bar at line 17689
const t5 = 'padding: max(env(safe-area-inset-top, 0px), 12px) 0 12px 0;';
const r5 = 'padding: calc(max(env(safe-area-inset-top, 0px), 54px) + 8px) 0 12px 0;';
if (!css.includes(t5)) throw new Error('t5 not found');
css = css.replace(t5, r5);

// 6. Append .cr-ratio-toggle-btn styles
const ratioStyles = `

/* Acoustic CR 3:2 Ratio Toggle Button */
.cr-ratio-toggle-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    margin-top: 6px;
    padding: 6px 10px;
    font-size: 11px;
    font-weight: 600;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.04);
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.15s ease;
    box-sizing: border-box;
}

.cr-ratio-toggle-btn.active {
    background: rgba(0, 229, 255, 0.14) !important;
    border-color: rgba(0, 229, 255, 0.5) !important;
    color: var(--primary-cyan) !important;
    box-shadow: 0 0 10px rgba(0, 229, 255, 0.18);
}

.cr-ratio-toggle-btn .ratio-indicator {
    font-size: 8px;
    color: #4ade80;
    transition: color 0.15s;
}

.cr-ratio-toggle-btn:not(.active) .ratio-indicator {
    color: #94a3b8;
}
`;

css += ratioStyles;

fs.writeFileSync('style.css', css, 'utf8');
console.log('Successfully updated style.css with safe-area spacing and 3:2 button styles!');
