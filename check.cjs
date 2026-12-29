const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const vm = require('node:vm');

const read = file => readFileSync(file, 'utf8');
for (const file of ['app.js', 'search.js', 'codes.js']) {
  new vm.Script(read(file), { filename: file });
}
const { GUIDES, GOALS, GROUPS, STAGES } = vm.runInNewContext(
  read('content.js') + '\n;({ GUIDES, GOALS, GROUPS, STAGES })', {}, { timeout: 1000 }
);
const pages = [...GUIDES, ...GOALS];
const ids = new Set(pages.map(page => page.id));
assert.equal(ids.size, pages.length, 'Duplicate page ID');
for (const page of pages) {
  assert.match(page.id, /^[a-z0-9-]+$/);
  assert.ok(existsSync(page.id + '/index.html'), 'Missing page for ' + page.id);
  if (page.custom === 'downloads') {
    const languages = new Set();
    for (const [code] of page.files) {
      assert.match(code, /^[a-z]{2}$/);
      assert.ok(!languages.has(code), 'Duplicate language ' + code);
      languages.add(code);
      assert.ok(existsSync('downloads/garlic-handbook-' + code + '.pdf'), 'Missing PDF for ' + code);
    }
  }
  for (const step of page.path || []) assert.ok(ids.has(step), 'Unknown goal step ' + step);
  for (const problem of page.probs || []) {
    assert.ok(Object.hasOwn(STAGES, problem.st), 'Unknown stage in ' + page.id);
  }
}
for (const guide of GUIDES) {
  assert.ok(GROUPS.some(group => group.id === guide.g), 'Unknown group in ' + guide.id);
}
for (const [, id] of JSON.stringify(pages).matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]/g)) {
  assert.ok(ids.has(id) || ['home', 'ask', 'problems'].includes(id), 'Unknown guide link ' + id);
}
console.log('Checked ' + GUIDES.length + ' guides and ' + GOALS.length + ' goals.');
