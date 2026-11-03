const fs = require('fs');

let appJs = fs.readFileSync('js/app.js', 'utf8');

const duplicateBlock = `    } catch {}
    // Standard defaults: #1 is Total Multi-Modal Reset (Notch + CR Neuromodulation + Binaurals)
    return ['total-reset', 'focus', 'gamma40-sensory'];
}`;

if (appJs.includes(duplicateBlock)) {
    appJs = appJs.replace(duplicateBlock, '');
    fs.writeFileSync('js/app.js', appJs, 'utf8');
    console.log('✓ Removed duplicate block');
} else {
    console.log('! Duplicate block not found');
}
