const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) results = results.concat(walk(fullPath));
    else if (file.endsWith('.tsx') || file.endsWith('.ts')) results.push(fullPath);
  });
  return results;
}

const files = walk('src/app')
  .concat(walk('src/components'))
  .concat(walk('src/hooks'))
  .concat(walk('src/constants'));

const output = [];
const buzzwords = [
  'pipeline', 'engine', 'backend', 'cloudinary', 'scaffolding', 'jwt',
  'architecture', 'persisted', 'telemetry', 'trade isolated', 'single click',
  'end-to-end', 'zero hassle', 'seamless', 'unlocked access', 'monetized',
  'entitlement', 'authoritative', 'held in escrow', 'deposit in escrow',
  'escrow protected', 'direct - no agency fee', 'marketplace visibility',
  'property management', 'legal agreements', 'job plug'
];

files.forEach((f) => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    const trimmed = l.trim();
    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed.includes('import ') ||
      trimmed.includes('console.')
    )
      return;

    const propMatch = trimmed.match(
      /(title|subtitle|label|placeholder|headerTitle|description|message|hint|prompt):\s*['"`]([^'"`]+)['"`]/i
    );
    if (propMatch) {
      const propVal = propMatch[2];
      buzzwords.forEach((bw) => {
        if (propVal.toLowerCase().includes(bw)) {
          output.push({
            file: f,
            line: idx + 1,
            text: propVal,
            type: 'prop-buzzword: ' + bw,
          });
        }
      });
      if (propVal.includes('(') && propVal.includes(')')) {
        output.push({
          file: f,
          line: idx + 1,
          text: propVal,
          type: 'prop-parentheses',
        });
      }
    }
  });
});

console.log('Total prop matches:', output.length);
output.forEach((o) =>
  console.log(o.file + ':' + o.line + ' [' + o.type + '] ' + o.text)
);
