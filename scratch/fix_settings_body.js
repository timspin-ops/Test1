const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const { updatedSettingsBody } = require('./prepare_settings_and_nowplaying');

const modalStart = html.indexOf('id="consumerSettingsModal"');
const bodyStart = html.indexOf('<div class="consumer-settings-body">', modalStart);
const modalCloseBtn = html.indexOf('</div>\n    </div>\n</div>', bodyStart);

html = html.substring(0, bodyStart) + updatedSettingsBody.trim() + '\n    </div>\n</div>' + html.substring(modalCloseBtn + 23);
fs.writeFileSync('index.html', html, 'utf8');
console.log('Cleanly replaced consumer-settings-body!');
