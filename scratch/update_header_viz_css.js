const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

const targetStr = '#btnHeaderToggleVisualizer:hover {\n    background: rgba(0, 240, 255, 0.2);\n    color: #ffffff;\n    border-color: #00f0ff;\n}';
const replStr = `#btnHeaderToggleVisualizer:hover {
    background: rgba(0, 240, 255, 0.2);
    color: #ffffff;
    border-color: #00f0ff;
}

#btnHeaderToggleVisualizer.active {
    background: rgba(0, 240, 255, 0.22);
    border-color: #00f0ff;
    color: #ffffff;
    box-shadow: 0 0 10px rgba(0, 240, 255, 0.35);
}`;

if (css.includes(targetStr)) {
    css = css.replace(targetStr, replStr);
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('Added #btnHeaderToggleVisualizer.active styling in style.css');
} else {
    // Append to end of style.css
    css += '\n' + `#btnHeaderToggleVisualizer.active {
    background: rgba(0, 240, 255, 0.22);
    border-color: #00f0ff;
    color: #ffffff;
    box-shadow: 0 0 10px rgba(0, 240, 255, 0.35);
}\n`;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('Appended #btnHeaderToggleVisualizer.active styling to style.css');
}
