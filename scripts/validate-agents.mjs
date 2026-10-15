import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseDocument } from 'yaml';

export const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));

const policies = {
  'feature-builder.agent.md': { name: 'Feature Builder', tools: ['agent', 'read', 'search'] },
  'product-manager.agent.md': { name: 'Product Manager', tools: ['read', 'search', 'edit'] },
  'architect.agent.md': { name: 'Architect', tools: ['read', 'search', 'edit'] },
  'engineer.agent.md': { name: 'Software Engineer', tools: ['read', 'search', 'edit', 'execute'] },
  'implementation-reviewer.agent.md': { name: 'Implementation Reviewer', tools: ['read', 'search'] },
  'problem-solver.agent.md': { name: 'Problem Solver', tools: ['read', 'search'] },
  'tech-spec-reviewer.agent.md': { name: 'Tech Spec Reviewer', tools: ['read', 'search'] },
};

const fields = new Set(['name', 'description', 'model', 'user-invocable', 'tools', 'agents']);
const coordinatorFile = 'feature-builder.agent.md';

export function readAgents(root = repositoryRoot) {
  const directory = path.join(root, '.github', 'agents');
  return readdirSync(directory)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => ({ file, text: readFileSync(path.join(directory, file), 'utf8') }));
}

export function validateAgents(agents) {
  const errors = [];
  const seenFiles = new Set();
  const seenNames = new Set();
  const definitions = new Map();
  const report = (file, message) => errors.push(`${file}: ${message}`);

  for (const { file, text } of agents) {
    if (seenFiles.has(file)) report(file, 'duplicate agent file');
    seenFiles.add(file);
    const policy = policies[file];
    if (!policy) {
      report(file, 'unexpected agent file; update the shipped agent policy intentionally');
      continue;
    }

    const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
    if (!match) {
      report(file, 'expected YAML frontmatter followed by a Markdown body');
      continue;
    }
    const document = parseDocument(match[1], { uniqueKeys: true });
    if (document.errors.length) {
      for (const error of document.errors) report(file, `invalid YAML: ${error.message}`);
      continue;
    }
    const metadata = document.toJS({ maxAliasCount: 0 });
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
      report(file, 'frontmatter must be a mapping');
      continue;
    }
    definitions.set(file, metadata);
    for (const key of Object.keys(metadata)) {
      if (!fields.has(key)) report(file, `unsupported frontmatter field "${key}"`);
    }
    for (const key of ['name', 'description', 'model']) {
      if (typeof metadata[key] !== 'string' || !metadata[key].trim()) {
        report(file, `${key} must be a non-empty string`);
      }
    }
    if (metadata.name !== policy.name) report(file, `name must remain "${policy.name}"`);
    if (seenNames.has(metadata.name)) report(file, 'duplicate agent name');
    seenNames.add(metadata.name);
    if (typeof metadata.model === 'string' && !/^.+ \(copilot\)$/.test(metadata.model)) {
      report(file, 'model must be an explicit qualified Copilot model name');
    }
    if (metadata['user-invocable'] !== true) {
      report(file, 'user-invocable must be true for standalone use');
    }
    if (!Array.isArray(metadata.tools) ||
        metadata.tools.length !== policy.tools.length ||
        new Set(metadata.tools).size !== metadata.tools.length ||
        !policy.tools.every((tool) => metadata.tools.includes(tool))) {
      report(file, `tools must be exactly: ${policy.tools.join(', ')}`);
    }
    if (file !== coordinatorFile && 'agents' in metadata) {
      report(file, 'specialists must not delegate to other agents');
    }
    if (!match[2].trim()) report(file, 'agent instructions must not be empty');
  }

  for (const file of Object.keys(policies)) {
    if (!seenFiles.has(file)) report(file, 'required agent is missing');
  }
  const coordinator = definitions.get(coordinatorFile);
  if (coordinator) {
    const expected = Object.entries(policies)
      .filter(([file]) => file !== coordinatorFile)
      .map(([, policy]) => policy.name);
    if (!Array.isArray(coordinator.agents) ||
        coordinator.agents.length !== expected.length ||
        new Set(coordinator.agents).size !== coordinator.agents.length ||
        !expected.every((name) => coordinator.agents.includes(name))) {
      report(coordinatorFile, 'agents must reference all six specialists exactly once by name');
    }
  }
  return errors;
}

export function validatePlugin(plugin, marketplace, manifest) {
  const errors = [];
  const report = (message) => errors.push(`plugin: ${message}`);
  for (const [name, value] of Object.entries({ plugin, marketplace, manifest })) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      report(`${name} metadata must be an object`);
    }
  }
  if (errors.length) return errors;
  if (plugin.name !== 'devpersona') report('name must be devpersona');
  if (plugin.version !== manifest.version) report('version must match package.json');
  if (plugin.license !== manifest.license) report('license must match package.json');
  if (typeof plugin.description !== 'string' || !plugin.description.trim()) {
    report('description must be a non-empty string');
  }
  if (plugin.agents !== '.github/agents') report('agents must use the canonical .github/agents directory');
  for (const field of ['skills', 'commands', 'hooks', 'extensions', 'mcpServers', 'lspServers', '$schema']) {
    if (field in plugin) report(`unexpected capability or format change: ${field}`);
  }
  if (marketplace.name !== 'devpersona-marketplace') report('marketplace name must be devpersona-marketplace');
  if (marketplace.metadata?.version !== manifest.version) report('marketplace version must match package.json');
  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length !== 1) {
    report('marketplace must contain exactly one plugin');
  } else {
    const entry = marketplace.plugins[0];
    if (!entry || entry.name !== plugin.name || entry.version !== plugin.version || entry.source !== './') {
      report('marketplace entry must reference this plugin and version at the repository root');
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const agents = readAgents();
  const json = (file) => JSON.parse(readFileSync(path.join(repositoryRoot, ...file), 'utf8'));
  const errors = [
    ...validateAgents(agents),
    ...validatePlugin(
      json(['plugin.json']),
      json(['.github', 'plugin', 'marketplace.json']),
      json(['package.json']),
    ),
  ];
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Validated ${agents.length} agents, explicit models, tools, plugin, and marketplace.`);
  }
}
