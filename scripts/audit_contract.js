const fs = require('fs');
const path = require('path');

// 1. Load Postman Collection
const postmanRaw = fs.readFileSync('Renta.postman_collection (1).json', 'utf8');
const postman = JSON.parse(postmanRaw);

const postmanEndpoints = [];

function extractRequests(items, folder = '') {
  items.forEach(it => {
    const currentFolder = folder ? `${folder} > ${it.name}` : it.name;
    if (it.request) {
      let urlStr = '';
      if (typeof it.request.url === 'string') {
        urlStr = it.request.url;
      } else if (it.request.url && it.request.url.raw) {
        urlStr = it.request.url.raw;
      }

      // Normalized path: strip base url and query params
      let normPath = urlStr.replace(/{{apiUrl}}/g, '').replace(/{{baseUrl}}/g, '').split('?')[0];
      if (normPath.startsWith('/api/v1')) {
        normPath = normPath.replace('/api/v1', '');
      }
      if (!normPath.startsWith('/')) normPath = '/' + normPath;

      const headers = (it.request.header || []).map(h => ({ key: h.key, value: h.value }));
      const hasAuth = headers.some(h => h.key && h.key.toLowerCase() === 'authorization') || 
                      (it.request.auth && it.request.auth.type !== 'noauth');

      let body = null;
      if (it.request.body && it.request.body.raw) {
        body = it.request.body.raw;
      }

      const responses = (it.response || []).map(r => ({
        name: r.name,
        code: r.code,
        status: r.status,
      }));

      postmanEndpoints.push({
        folder: folder || 'Root',
        name: it.name,
        method: it.request.method.toUpperCase(),
        url: urlStr,
        normPath,
        hasAuth,
        body,
        responses,
      });
    }
    if (it.item) {
      extractRequests(it.item, currentFolder);
    }
  });
}

extractRequests(postman.item);

// 2. Scan src/services/
const servicesDir = path.join(__dirname, '../src/services');
const serviceFiles = fs.readdirSync(servicesDir).filter(f => f.endsWith('.ts') && f !== 'api.ts');

const servicesCode = {};
serviceFiles.forEach(f => {
  servicesCode[f] = fs.readFileSync(path.join(servicesDir, f), 'utf8');
});

// Also scan all frontend UI code for usages
function getFilesRecursive(dir, ext = ['.tsx', '.ts']) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'graphify-out') {
        results = results.concat(getFilesRecursive(fullPath, ext));
      }
    } else if (ext.some(e => file.endsWith(e))) {
      results.push(fullPath);
    }
  });
  return results;
}

const allFrontendFiles = getFilesRecursive(path.join(__dirname, '../src')).filter(f => {
  return !f.includes(path.join('src', 'services')) && !f.includes(path.join('src', 'types'));
});

const frontendFileContents = allFrontendFiles.map(f => ({
  file: f,
  relFile: path.relative(path.join(__dirname, '..'), f).replace(/\\/g, '/'),
  content: fs.readFileSync(f, 'utf8')
}));

function pathToTokens(p) {
  return p.split('/')
    .filter(Boolean)
    .map(seg => {
      if (seg.startsWith(':') || seg.startsWith('{{') || seg.includes('${')) return '*';
      return seg.toLowerCase();
    });
}

function tokensMatch(t1, t2) {
  if (t1.length !== t2.length) return false;
  for (let i = 0; i < t1.length; i++) {
    if (t1[i] === '*' || t2[i] === '*') continue;
    if (t1[i] !== t2[i]) return false;
  }
  return true;
}

// Extract all service endpoint definitions
const serviceEndpoints = [];
serviceFiles.forEach(file => {
  const content = servicesCode[file];
  // split by endpoint name: builder.(query|mutation)
  const endpointBlocks = content.split(/(?=\n\s*\w+:\s*builder\.(?:query|mutation))/);
  
  endpointBlocks.forEach(block => {
    const headerMatch = block.match(/\s*(\w+):\s*builder\.(query|mutation)/);
    if (!headerMatch) return;
    const endpointName = headerMatch[1];
    const type = headerMatch[2];

    let method = type === 'mutation' ? 'POST' : 'GET';
    const methodMatch = block.match(/method:\s*['"](\w+)['"]/);
    if (methodMatch) method = methodMatch[1].toUpperCase();

    let rawUrl = '';
    const urlMatch = block.match(/url:\s*[`'"]([^`'"]+)[`'"]/);
    if (urlMatch) {
      rawUrl = urlMatch[1];
    } else {
      const directMatch = block.match(/query:\s*\([^)]*\)\s*=>\s*[`'"]([^`'"]+)[`'"]/);
      if (directMatch) rawUrl = directMatch[1];
    }

    if (rawUrl) {
      serviceEndpoints.push({
        file,
        endpointName,
        method,
        rawUrl,
        tokens: pathToTokens(rawUrl)
      });
    }
  });
});

console.log(`Parsed ${serviceEndpoints.length} endpoint functions across ${serviceFiles.length} service files.`);

// Match postman endpoints to frontend
const auditReport = postmanEndpoints.map((pep, idx) => {
  const isAdmin = pep.folder.toUpperCase().includes('ADMIN') || pep.normPath.startsWith('/admin');
  const isWebhook = pep.normPath.includes('/webhooks');
  const isHealth = pep.normPath.includes('/health');

  const pepTokens = pathToTokens(pep.normPath);

  // Find matching service endpoint
  const matched = serviceEndpoints.find(sep => {
    const pathOk = tokensMatch(pepTokens, sep.tokens);
    const methodOk = pep.method === sep.method || 
                     (pep.method === 'PATCH' && (sep.method === 'PATCH' || sep.method === 'POST')) ||
                     (pep.method === 'PUT' && (sep.method === 'PUT' || sep.method === 'PATCH'));
    return pathOk && methodOk;
  });

  // Check UI usages
  const uiUsages = [];
  if (matched) {
    const capName = matched.endpointName.charAt(0).toUpperCase() + matched.endpointName.slice(1);
    const queryHook = `use${capName}Query`;
    const mutHook = `use${capName}Mutation`;

    frontendFileContents.forEach(ff => {
      if (ff.content.includes(queryHook)) {
        uiUsages.push({ hook: queryHook, file: ff.relFile });
      } else if (ff.content.includes(mutHook)) {
        uiUsages.push({ hook: mutHook, file: ff.relFile });
      } else if (ff.content.includes(matched.endpointName)) {
        uiUsages.push({ hook: matched.endpointName, file: ff.relFile });
      }
    });
  }

  let status = 'MISSING';
  let notes = '';

  if (isAdmin) {
    status = 'UNTESTABLE';
    notes = 'Platform Admin Staff web portal endpoint (Not meant for mobile app client)';
  } else if (isWebhook) {
    status = 'UNTESTABLE';
    notes = 'Payment gateway server-to-server webhook endpoint (Backend-only)';
  } else if (isHealth) {
    status = 'UNTESTABLE';
    notes = 'DevOps / Server infrastructure health probe';
  } else if (matched) {
    const uniqueFiles = [...new Set(uiUsages.map(u => u.file))];
    if (uniqueFiles.length > 0) {
      status = 'IMPLEMENTED';
      notes = `Defined in ${matched.file} (${matched.endpointName}), consumed in UI (${uniqueFiles.slice(0, 2).join(', ')})`;
    } else {
      status = 'PARTIALLY IMPLEMENTED';
      notes = `Defined in ${matched.file} (${matched.endpointName}) but no active UI screen consumes it`;
    }
  } else {
    status = 'MISSING';
    notes = 'No corresponding RTK Query service or UI component exists';
  }

  return {
    index: idx + 1,
    folder: pep.folder,
    name: pep.name,
    method: pep.method,
    url: pep.url,
    normPath: pep.normPath,
    hasAuth: pep.hasAuth,
    matchedService: matched ? matched.file : null,
    matchedEndpoint: matched ? matched.endpointName : null,
    status,
    notes,
    uiFiles: matched ? [...new Set(uiUsages.map(u => u.file))].slice(0, 3) : []
  };
});

fs.writeFileSync('scripts/contract_audit_results.json', JSON.stringify(auditReport, null, 2));

const summary = {
  total: auditReport.length,
  implemented: auditReport.filter(r => r.status === 'IMPLEMENTED').length,
  partially_implemented: auditReport.filter(r => r.status === 'PARTIALLY IMPLEMENTED').length,
  missing: auditReport.filter(r => r.status === 'MISSING').length,
  untestable: auditReport.filter(r => r.status === 'UNTESTABLE').length,
};

console.log('Contract Audit Summary:', JSON.stringify(summary, null, 2));
