import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { repositoryRoot, validatePlugin } from '../scripts/validate-agents.mjs';

const json = (...file) => JSON.parse(readFileSync(path.join(repositoryRoot, ...file), 'utf8'));
const plugin = json('plugin.json');
const marketplace = json('.github', 'plugin', 'marketplace.json');
const manifest = json('package.json');

test('plugin and marketplace share the release version and canonical agent sources', () => {
  assert.deepEqual(validatePlugin(plugin, marketplace, manifest), []);
});

for (const field of ['skills', 'commands', 'hooks', 'extensions', 'mcpServers', 'lspServers', '$schema']) {
  test(`thin plugin cannot silently add ${field}`, () => {
    assert.ok(validatePlugin({ ...plugin, [field]: 'unexpected' }, marketplace, manifest)
      .some((error) => error.includes(`format change: ${field}`)));
  });
}

for (const [field, value, message] of [
  ['name', 'other-plugin', 'name must'],
  ['version', '0.0.0', 'version must'],
  ['license', 'UNLICENSED', 'license must'],
  ['description', '', 'description must'],
  ['agents', '../outside', 'canonical'],
]) {
  test(`rejects inconsistent plugin ${field}`, () => {
    assert.ok(validatePlugin({ ...plugin, [field]: value }, marketplace, manifest)
      .some((error) => error.includes(message)));
  });
}

test('marketplace cannot redirect installation or drift from the release', () => {
  for (const invalid of [
    { ...marketplace, name: 'other-marketplace' },
    { ...marketplace, metadata: { version: '0.0.0' } },
    { ...marketplace, plugins: [] },
    { ...marketplace, plugins: [null] },
    { ...marketplace, plugins: [...marketplace.plugins, marketplace.plugins[0]] },
    { ...marketplace, plugins: [{ ...marketplace.plugins[0], source: '../outside' }] },
    { ...marketplace, plugins: [{ ...marketplace.plugins[0], version: '0.0.0' }] },
  ]) {
    assert.notDeepEqual(validatePlugin(plugin, invalid, manifest), []);
  }
});

test('invalid metadata roots fail with an explicit diagnostic', () => {
  for (const value of [null, [], 'not an object']) {
    assert.match(validatePlugin(value, marketplace, manifest)[0], /metadata must be an object/);
    assert.match(validatePlugin(plugin, value, manifest)[0], /metadata must be an object/);
    assert.match(validatePlugin(plugin, marketplace, value)[0], /metadata must be an object/);
  }
});
