import assert from 'node:assert/strict';
import test from 'node:test';
import { readAgents, validateAgents } from '../scripts/validate-agents.mjs';

const agents = readAgents();
const coordinator = 'feature-builder.agent.md';

function changed(file, transform) {
  return agents.map((agent) => agent.file === file
    ? { ...agent, text: transform(agent.text) }
    : agent);
}

test('all seven shipped agents satisfy the definition contract', () => {
  assert.equal(agents.length, 7);
  assert.deepEqual(validateAgents(agents), []);
});

test('frontmatter accepts Windows line endings and a BOM', () => {
  const windowsAgents = agents.map((agent) => ({
    ...agent,
    text: `\uFEFF${agent.text.replace(/\r?\n/g, '\r\n')}`,
  }));
  assert.deepEqual(validateAgents(windowsAgents), []);
});

for (const field of ['name', 'description', 'model']) {
  test(`rejects a missing ${field}`, () => {
    const invalid = changed(coordinator, (text) =>
      text.replace(new RegExp(`^${field}:.*\\r?\\n`, 'm'), ''));
    assert.ok(validateAgents(invalid).some((error) => error.includes(`${field} must`)));
  });
}

for (const [name, transform, message] of [
  ['missing frontmatter', (text) => text.replace(/^---/, ''), 'expected YAML frontmatter'],
  ['malformed YAML', (text) => text.replace('tools: [', 'tools: [['), 'invalid YAML'],
  ['duplicate YAML keys', (text) => text.replace('name:', 'name: Duplicate\nname:'), 'invalid YAML'],
  ['unknown fields', (text) => text.replace('name:', 'modle: typo\nname:'), 'unsupported frontmatter'],
  ['empty instructions', (text) => `${text.split(/---\r?\n/).slice(0, 2).join('---\n')}---\n`, 'instructions must not be empty'],
  ['implicit model', (text) => text.replace(/^model:.*$/m, 'model: auto'), 'explicit qualified'],
  ['model list', (text) => text.replace(/^model:.*$/m, 'model: [GPT-5.4]'), 'model must be a non-empty string'],
  ['hidden agent', (text) => text.replace('user-invocable: true', 'user-invocable: false'), 'user-invocable must'],
  ['string boolean', (text) => text.replace('user-invocable: true', "user-invocable: 'true'"), 'user-invocable must'],
  ['duplicate tool', (text) => text.replace("'agent', 'read'", "'agent', 'agent'"), 'tools must be exactly'],
  ['unknown delegate', (text) => text.replace('agents: [Architect,', 'agents: [Unknown,'), 'agents must reference'],
  ['duplicate delegate', (text) => text.replace('agents: [Architect,', 'agents: [Product Manager,'), 'agents must reference'],
  ['unrestricted delegates', (text) => text.replace(/^agents:.*$/m, "agents: '*'"), 'agents must reference'],
  ['missing delegation tool', (text) => text.replace("'agent', ", ''), 'tools must be exactly'],
]) {
  test(`rejects ${name}`, () => {
    assert.ok(validateAgents(changed(coordinator, transform))
      .some((error) => error.includes(message)));
  });
}

for (const file of ['implementation-reviewer.agent.md', 'tech-spec-reviewer.agent.md', 'problem-solver.agent.md']) {
  for (const tool of ['edit', 'execute', 'agent', 'vscode/runCommand']) {
    test(`${file} cannot gain ${tool} capability`, () => {
      const invalid = changed(file, (text) => text.replace("'read', 'search'", `'read', 'search', '${tool}'`));
      assert.ok(validateAgents(invalid).some((error) => error.includes('tools must be exactly')));
    });
  }
}

test('specialists cannot delegate even when given an agents field', () => {
  const invalid = changed('engineer.agent.md', (text) =>
    text.replace('name:', 'agents: [Architect]\nname:'));
  assert.ok(validateAgents(invalid).some((error) => error.includes('must not delegate')));
});

test('missing, duplicate, renamed, and unexpected agents are rejected', () => {
  assert.ok(validateAgents(agents.slice(1)).some((error) => error.includes('required agent is missing')));
  assert.ok(validateAgents([...agents, agents[0]]).some((error) => error.includes('duplicate agent file')));
  assert.ok(validateAgents(changed(coordinator, (text) => text.replace('name: Feature Builder', 'name: Architect')))
    .some((error) => error.includes('duplicate agent name')));
  assert.ok(validateAgents([...agents, { file: 'extra.chatmode.md', text: '' }])
    .some((error) => error.includes('unexpected agent file')));
});
