import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readAgents, repositoryRoot } from '../scripts/validate-agents.mjs';

test('release archive preserves hidden agent paths, documents, content, and checksum', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'devpersona-package-'));
  const script = path.join(repositoryRoot, 'scripts', 'package-release.ps1');
  try {
    execFileSync('pwsh', ['-NoProfile', '-File', script, '-OutputDirectory', directory]);
    const manifest = JSON.parse(readFileSync(path.join(repositoryRoot, 'package.json'), 'utf8'));
    const name = `copilot-devpersona-v${manifest.version}.zip`;
    const archive = path.join(directory, name);
    const hash = createHash('sha256').update(readFileSync(archive)).digest('hex');
    assert.equal(readFileSync(`${archive}.sha256`, 'utf8'), `${hash}  ${name}\n`);

    const output = execFileSync('pwsh', ['-NoProfile', '-Command', `
      $ErrorActionPreference = 'Stop'
      $zip = [IO.Compression.ZipFile]::OpenRead($env:DEVPERSONA_TEST_ARCHIVE)
      try {
        $entries = @($zip.Entries | ForEach-Object {
          $stream = $_.Open()
          $sha = [Security.Cryptography.SHA256]::Create()
          try {
            @{ path = $_.FullName; hash = [Convert]::ToHexString($sha.ComputeHash($stream)).ToLowerInvariant() }
          } finally { $sha.Dispose(); $stream.Dispose() }
        })
        ConvertTo-Json -InputObject $entries -Compress
      } finally { $zip.Dispose() }
    `], { encoding: 'utf8', env: { ...process.env, DEVPERSONA_TEST_ARCHIVE: archive } });
    const entries = JSON.parse(output);
    const expected = [
      ...readAgents().map(({ file }) => `.github/agents/${file}`),
      'plugin.json', '.github/plugin/marketplace.json',
      'README.md', 'DevPersona.png', 'LICENSE', 'CHANGELOG.md', 'CONTRIBUTING.md',
      `RELEASE-NOTES-v${manifest.version}.md`, 'docs/acceptance-checklist.md',
    ];
    assert.deepEqual(entries.map((entry) => entry.path).sort(), expected.sort());
    for (const entry of entries) {
      const source = readFileSync(path.join(repositoryRoot, ...entry.path.split('/')));
      assert.equal(entry.hash, createHash('sha256').update(source).digest('hex'), entry.path);
    }
    const repeated = spawnSync('pwsh', ['-NoProfile', '-File', script, '-OutputDirectory', directory],
      { encoding: 'utf8' });
    assert.notEqual(repeated.status, 0);
    assert.match(repeated.stderr, /Release output already exists/);
    assert.equal(createHash('sha256').update(readFileSync(archive)).digest('hex'), hash);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
