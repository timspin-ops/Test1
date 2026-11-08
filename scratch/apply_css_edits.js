const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

// Append new targeted UI styles for Advanced Settings, 2AFC discenrment, and Visualizer toggle
const newStyles = `
/* ==========================================================================
   ACUTONE: ADVANCED SETTINGS DISCERNING CARDS & INLINE (i) TITLES
   ========================================================================== */
.clinical-advanced-drawer .advanced-drawer-body {
    padding: 14px 16px 18px !important;
}

.cr-control-cell,
.advanced-drawer-body .deck-control-group,
.advanced-drawer-body .sound-advanced-grid > div {
    background: rgba(15, 23, 42, 0.75) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    border-radius: 10px !important;
    padding: 12px 14px !important;
    margin-bottom: 12px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3) !important;
    box-sizing: border-box !important;
}

.cr-control-cell:hover,
.advanced-drawer-body .deck-control-group:hover {
    border-color: rgba(0, 240, 255, 0.35) !important;
    box-shadow: 0 4px 16px rgba(0, 240, 255, 0.1) !important;
}

.cr-control-cell .attribute-label,
.advanced-drawer-body .deck-control-group .attribute-label,
.advanced-drawer-body label.attribute-label,
.cr-advanced-dropdowns-grid label {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: flex-start !important;
    text-align: left !important;
    width: 100% !important;
    gap: 8px !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    color: #f1f5f9 !important;
    margin-bottom: 2px !important;
}

.cr-control-cell .attribute-label span,
.advanced-drawer-body .deck-control-group .attribute-label span {
    text-align: left !important;
    display: inline-block !important;
}

.cr-control-cell .attribute-label .setting-info-btn,
.advanced-drawer-body .deck-control-group .attribute-label .setting-info-btn,
.advanced-drawer-body .setting-info-btn {
    display: inline-flex !important;
    margin-left: 4px !important;
    flex-shrink: 0 !important;
}

.cr-control-cell select,
.advanced-drawer-body select {
    width: 100% !important;
    background: rgba(10, 15, 29, 0.95) !important;
    border: 1px solid rgba(255, 255, 255, 0.18) !important;
    border-radius: 8px !important;
    padding: 10px 14px !important;
    color: #ffffff !important;
    font-size: 13px !important;
    font-weight: 600 !important;
}

/* Header Visualizer Toggle Button */
#btnHeaderToggleVisualizer {
    background: rgba(0, 240, 255, 0.10);
    border: 1px solid rgba(0, 240, 255, 0.38);
    color: var(--primary-cyan, #00f0ff);
    font-size: 11.5px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 999px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.2s ease;
}

#btnHeaderToggleVisualizer:hover {
    background: rgba(0, 240, 255, 0.22);
    border-color: #00f0ff;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 240, 255, 0.25);
}

/* Quick Collapse button inside visualizer bar */
#btnQuickCollapseVisualizer {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #cbd5e1;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.18s ease;
}

#btnQuickCollapseVisualizer:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.5);
    color: #fca5a5;
}

/* High-Discernment 2AFC Direct Match CTA Button */
.btn-direct-match-found {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 10px !important;
    width: 100% !important;
    padding: 14px 20px !important;
    margin-top: 14px !important;
    margin-bottom: 6px !important;
    background: linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%) !important;
    border: 1.5px solid #6ee7b7 !important;
    border-radius: 12px !important;
    color: #ffffff !important;
    font-size: 14px !important;
    font-weight: 800 !important;
    letter-spacing: 0.3px !important;
    cursor: pointer !important;
    box-shadow: 0 4px 20px rgba(16, 185, 129, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4) !important;
    transition: all 0.2s ease !important;
}

.btn-direct-match-found:hover {
    background: linear-gradient(135deg, #10b981 0%, #34d399 100%) !important;
    border-color: #a7f3d0 !important;
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 26px rgba(16, 185, 129, 0.6) !important;
}

/* Hide confidence pill from 2AFC top bar */
#detailedConfidenceIndicator,
.detailed-progress-meta #detailedConfidenceIndicator {
    display: none !important;
}
`;

css += '\n' + newStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('Successfully updated style.css!');
