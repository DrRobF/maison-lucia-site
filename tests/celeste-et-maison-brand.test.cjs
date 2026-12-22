const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../next.config.js');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('customer and owner surfaces use the new jewelry brand and Instagram account', () => {
  for (const file of ['pages/celeste-et-maison.js', 'pages/celeste-et-maison/shop.js', 'pages/celeste-et-maison/manage.js', 'components/PrimaryNav.js']) {
    const text = read(file);
    assert.match(text, /Celeste et Maison/);
    assert.doesNotMatch(text, /arm party|arm-party|armpartymiami/i);
  }
  assert.match(read('pages/celeste-et-maison.js'), /instagram\.com\/celesteetmaison\//);
  assert.match(read('pages/celeste-et-maison/shop.js'), /instagram\.com\/celesteetmaison\//);
});

test('old storefront links redirect and new API routes preserve inventory implementation', async () => {
  assert.deepEqual(await config.redirects(), [
    { source: '/arm-party/:path*', destination: '/celeste-et-maison/:path*', permanent: true },
  ]);
  assert.deepEqual(await config.rewrites(), [
    { source: '/api/celeste-et-maison/:action', destination: '/api/arm-party/:action' },
  ]);
  assert.match(read('pages/api/arm-party/[action].js'), /FROM ap_products/);
  assert.match(read('pages/api/arm-party/[action].js'), /checkoutEnabled:false/);
});
