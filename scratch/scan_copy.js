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

const files = walk('src');
const matches = [];

files.forEach((f) => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    const trimmed = l.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.includes('import ') || trimmed.includes('export interface')) {
      return;
    }
    
    // Check for parentheses in strings or text
    const hasParenInText = />[^<]*\([^)<>]{3,}\)[^<]*</.test(trimmed);
    const hasParenInProps = /(title|label|subtitle|message|placeholder|headerTitle|heading|desc|description):\s*['"`][^'"`]*\([^)]+\)[^'"`]*['"`]/i.test(trimmed);
    
    // Check for developer buzzwords in copy
    const hasDevTerms = /(backend|database|escrow|pipeline|engine|scaffolding|cloudinary|endpoint|schema|payload|telemetry|jwt|token|dispatch|persisted|unlocked access|trade isolated)/i.test(trimmed);

    if (hasParenInText || hasParenInProps || (hasDevTerms && (trimmed.includes('Text') || trimmed.includes('toast.') || trimmed.includes('modal.') || trimmed.includes('title') || trimmed.includes('message')))) {
      matches.push({ file: f, line: idx + 1, text: trimmed });
    }
  });
});

console.log(`Found ${matches.length} suspicious copy items:`);
matches.forEach((m) => console.log(`${m.file}:${m.line} -> ${m.text}`));
