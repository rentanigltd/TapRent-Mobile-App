const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk('src/app').concat(walk('src/components')).concat(walk('src/hooks'));
const output = [];

// Keywords that often signify developer-written or AI-generated copy
const buzzwords = [
  'pipeline', 'engine', 'backend', 'cloudinary', 'scaffolding', 'escrow',
  'jwt', 'architecture', 'persisted', 'telemetry', 'dispatch',
  'trade isolated', 'single click', 'end-to-end', 'zero hassle', 'seamless',
  'unlocked access', 'monetized', 'entitlement', 'authoritative',
  'held in escrow', 'deposit in escrow', 'escrow protected'
];

files.forEach((f) => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    const trimmed = l.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.includes('import ') || trimmed.includes('console.')) {
      return;
    }

    // Match text nodes: >Text<
    const textMatches = trimmed.match(/>([^<>{}]*)</g);
    if (textMatches) {
      textMatches.forEach(tm => {
        const text = tm.replace(/[><]/g, '').trim();
        if (text.length > 2) {
          buzzwords.forEach(bw => {
            if (text.toLowerCase().includes(bw)) {
              output.push({ file: f, line: idx + 1, text, type: 'buzzword: ' + bw });
            }
          });
          if (text.includes('(') && text.includes(')')) {
            output.push({ file: f, line: idx + 1, text, type: 'parentheses' });
          }
        }
      });
    }

    // Match toast / modal messages
    if (/(toast\.(info|success|error|warn)|modal\.(info|success|error|warn))\(([^)]+)\)/.test(trimmed)) {
      output.push({ file: f, line: idx + 1, text: trimmed, type: 'toast/modal' });
    }
  });
});

console.log(`Found ${output.length} items:`);
output.forEach(o => console.log(`[${o.type}] ${o.file}:${o.line} -> ${o.text}`));
