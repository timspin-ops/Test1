const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('has btnHeaderToggleVisualizer:', html.includes('btnHeaderToggleVisualizer'));
console.log('has btnQuickCollapseVisualizer:', html.includes('btnQuickCollapseVisualizer'));
console.log('has btnDetailedReplaySeq:', html.includes('btnDetailedReplaySeq'));
console.log('has btnMatchFoundNow:', html.includes('btnMatchFoundNow'));
console.log('has 216 selected in binaural carrier:', html.includes('value="216" selected'));

// Check relative order in 2AFC test section
const replayIdx = html.indexOf('id="btnDetailedReplaySeq"');
const cardAIdx = html.indexOf('id="cardToneA"');
const matchFoundIdx = html.indexOf('id="btnMatchFoundNow"');

console.log('Replay index:', replayIdx);
console.log('Card A index:', cardAIdx);
console.log('Match Found index:', matchFoundIdx);
console.log('Order is correct (Replay < CardA < MatchFound):', replayIdx < cardAIdx && cardAIdx < matchFoundIdx);
