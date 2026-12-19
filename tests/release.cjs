// Verify the production checkout without fetching anything from a release branch.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');
const version = /const AXIS_RELEASE='V([\d.]+)'/.exec(read('app.js'))[1];
const scope = 'https://example.invalid/Axis/';
const worker = {URL, self: {registration: {scope}, addEventListener() {}}};
const {ASSETS, READER, CACHE} = vm.runInNewContext(
  read('sw.js') + '\n;({ASSETS, READER, CACHE})', worker
);
assert.equal(CACHE, 'axis-app-v' + version.replaceAll('.', '-'));
assert(html.includes('<title>AXIS V' + version + ' '));
const expected = new Set(['index.html']);
for (const [, src] of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
  expected.add(src);
}
for (const icon of JSON.parse(read('manifest.webmanifest')).icons) expected.add(icon.src);
const cached = new Set(Array.from(ASSETS, x => x.replace(/^\.\//, '')));
assert.deepEqual(cached, expected);
for (const asset of [...cached, ...READER]) {
  const url = new URL(asset, scope);
  assert(url.href.startsWith(scope), asset);
  const file = url.pathname.slice('/Axis/'.length);
  if (cached.has(asset) && /\.(js|webmanifest)$/.test(file)) {
    assert.equal(url.search, '?v=axis-' + version, file);
  }
  assert(fs.statSync(path.join(root, file)).size > 0, file);
}
for (const name of ['tesseract.min.js', 'worker.min.js', 'tesseract-core-lstm.js',
                    'tesseract-core-lstm.wasm', 'eng.traineddata.gz']) {
  assert(READER.has(scope + name), name);
}
console.log('PASS standalone release, matching cache, local scripts, icons and OCR assets');
