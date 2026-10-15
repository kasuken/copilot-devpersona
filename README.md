<p align="center">
  <img src="DevPersona.png" alt="DevPersona Logo" width="400"/>
</p>

<h1 align="center">Copilot DevPersona</h1>

<p align="center">
  <strong>A small engineering team for GitHub Copilot. Just seven Markdown agents.</strong>
</p>

DevPersona gives GitHub Copilot recognizable roles: Product Manager, Architect, Engineer,
reviewers, and a diagnostic specialist. Use them individually or let **Feature Builder**
coordinate a feature from requirements to implementation and review.

There is no runtime or orchestrator service to install. Install the **DevPersona agent plugin**
or copy the agent files into your project, choose a persona, and describe the work.

**v1.1.0 is a prerelease.** CLI installation and workflow smoke tests are covered; interactive
VS Code acceptance is still pending. See [compatibility](#compatibility) before adopting it.

## What's new in v1.1

- **Standard and Quick workflows:** keep documentation-first delivery, or explicitly request a
  lighter path for a small change.
- **Clear ownership:** reviewers report findings; the Engineer implements fixes.
- **Earlier design feedback:** review risky designs before coding, not after.
- **Bounded repair loops:** stop and report blockers after two repair-and-recheck cycles per gate.
- **Explicit per-agent models:** role-specific assignments remain in the agent files.
- **Standalone specialists:** all seven agents are selectable in the agent picker.
- **Installable plugin:** one lightweight bundle for Copilot, with a marketplace installation
  route and the same seven source files.

See the [changelog](CHANGELOG.md) and [v1.1.0 release notes](RELEASE-NOTES-v1.1.0.md).

## Installation

### Requirements

Use a current version of [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli)
or [VS Code](https://code.visualstudio.com/) with GitHub Copilot. Sign in and ensure agent chat,
subagent invocation, and the pinned models are available for your account and organization.

### Install the plugin with Copilot CLI

```powershell
copilot plugin marketplace add kasuken/copilot-devpersona
copilot plugin install devpersona@devpersona-marketplace
copilot plugin list
```

Start a new Copilot session and use `/agent` to choose **Feature Builder** or a specialist.
The CLI also supports selecting a namespaced agent directly:

```powershell
copilot --agent devpersona:feature-builder
```

For a reproducible release installation, add the marketplace using
`kasuken/copilot-devpersona#v1.1.0` instead. A pinned marketplace does not advance to newer
releases automatically.

The direct command `copilot plugin install kasuken/copilot-devpersona` also works, but recent
CLI versions warn that direct installs are deprecated. The marketplace route above is recommended.

### Install the plugin in VS Code

Ensure `chat.plugins.enabled` is enabled. Run **Chat: Install Plugin From Source** from the
Command Palette and enter `https://github.com/kasuken/copilot-devpersona`.
Alternatively, add `kasuken/copilot-devpersona` to `chat.plugins.marketplaces`, search
`@agentPlugins` in the Extensions view, and install **devpersona**.

VS Code can also discover plugins installed by Copilot CLI. Its plugin management interfaces
can maintain separate inventories; manage a plugin from the interface used to install it.
These VS Code installation paths follow the current documentation but have not been
interactively accepted for this prerelease.

### Copy the agents instead

Download and extract an agent ZIP from [GitHub Releases](https://github.com/kasuken/copilot-devpersona/releases),
or clone this repository. Enable hidden-file display if you cannot see `.github`.

Copy the seven `.agent.md` files from the source `.github\agents` directory into your project's
`.github\agents` directory. Merge the directories: do not replace your entire `.github` folder.
Keep the [MIT license notice](LICENSE) with redistributed copies.

For Windows PowerShell, run this from your **destination project's root**, setting `$source`
to the extracted release or cloned repository's agents directory:

```powershell
$source = 'C:\Downloads\devpersona-release\.github\agents'
$target = Join-Path (Get-Location) '.github\agents'
$agents = @(Get-ChildItem -LiteralPath $source -Filter '*.agent.md' -File -ErrorAction Stop)
if ($agents.Count -ne 7) {
    throw 'Expected the seven DevPersona agent files. Check the source path.'
}
$conflicts = @($agents | Where-Object {
    Test-Path -LiteralPath (Join-Path $target $_.Name)
})
if ($conflicts.Count) {
    throw "Existing agents would be overwritten: $($conflicts.Name -join ', '). Compare them first."
}
New-Item -ItemType Directory -Path $target -Force | Out-Null
foreach ($agent in $agents) {
    Copy-Item -LiteralPath $agent.FullName -Destination $target -ErrorAction Stop
}
```

On other platforms, the same directory merge can be done in your file manager or editor.
Open Copilot Chat and choose **Feature Builder** or a specialist from the agent dropdown.
Reload the VS Code window if the new agents do not appear.

### Updating or removing the plugin

```powershell
copilot plugin marketplace update devpersona-marketplace
copilot plugin update devpersona@devpersona-marketplace
```

Restart your session after an update. To remove it:

```powershell
copilot plugin uninstall devpersona@devpersona-marketplace
```

In VS Code, use **Extensions: Check for Extension Updates** or manage the plugin from its
installation interface. Plugin updates may replace cached files; use the manual-copy option
if you want to maintain your own model or instruction customizations.

### Updating a manual-copy installation

Save or commit your local agent customizations first. Download the desired release, compare
its seven files with your installed copies, and merge the changes you want. Do not overwrite
unrelated agents or your entire `.github` directory.

If you use a Git submodule as the source, updating that submodule **does not update copied
agents**. You must still compare and copy or merge the files into `.github\agents`.
Use tagged releases when you want a reproducible starting point.
Choose either plugin installation or local copies in a project, not both, to avoid duplicate
personas and unexpected precedence.

## Usage

Select an agent with `/agent` in Copilot CLI or the **agent dropdown** in VS Code before entering
your request. Custom agents are not invoked by typing an `@` chat-participant mention.

### Standard: documentation-first delivery

Standard is Feature Builder's default:

```text
Product Manager -> Architect -> design review when risk warrants it
                -> Software Engineer -> Implementation Reviewer -> fixes and recheck
```

The Product Manager saves `docs\<feature-name>-prd.md`; the Architect saves the matching
`docs\<feature-name>-techspec.md`. Existing relevant documents can be reused.
If `docs` is missing, Feature Builder first asks the Engineer to create only that directory.
This preparation does not authorize application changes before design approval.
When invoking Product Manager or Architect standalone in a CLI host that cannot create parent
directories through its file tools, create `docs` first or use Feature Builder.

The coordinator requests pre-implementation design review for security-sensitive work, migrations,
breaking changes, concurrency, or substantial architectural impact. An implementation review
checks the changed and affected scope against the acceptance criteria.

With **Feature Builder** selected:

```text
Add a blog-post API with CRUD operations, author authorization, pagination,
and tests. Follow the existing framework and database conventions.
```

### Quick: small, explicitly requested changes

Quick keeps the plan and acceptance criteria in chat, then delegates implementation and relevant
checks to the Engineer. No PRD or specification is created unless requested. Additional review
runs when requested or unexpected risk emerges.

```text
Quick: fix the settings label that says "Notificaitons". Keep the change
limited to that label and its existing test.
```

Quick is not a shortcut for risky work. If the request involves authentication, authorization,
sensitive data, migrations, breaking interfaces, or substantial cross-cutting changes, Feature
Builder asks to switch to Standard.

### Planning and reviews without implementation

```text
Plan only: add a dark-mode toggle that remembers the preference and respects
the system default. Explain the approach in chat; do not change files.
```

Plan-only and review-only requests do not authorize implementation or automatic document
creation. Explicitly ask to save a document when you want one.

For a diagnosis, select **Problem Solver**:

```text
Investigate why cart items survive logout. Identify the cause and propose
a regression test, but do not implement a fix.
```

For a standalone design or implementation review, select the corresponding reviewer and supply
the relevant specification, acceptance criteria, or file references.

### Completion and blockers

Delegates return compact handoffs: outcome, file paths, check results, findings, and blockers.
Checks are reported as **Passed**, **Failed**, or **Not run** with reasons.

Review findings go back to the Engineer for implementation, with Problem Solver used only when
diagnosis is needed. Each design or implementation gate allows at most **two repair-and-recheck
cycles** after the initial review. Unresolved requirements, unavailable capabilities, or repeated
failures stop the workflow rather than producing a false success.

## Agents and models

All agents are defined in `.github\agents` and can be selected individually. The root `plugin.json`
points directly at this directory: there are no generated copies or separate CLI prompts.

| Agent | File | Responsibility | Pinned model |
|-------|------|----------------|--------------|
| Feature Builder | `feature-builder.agent.md` | Select workflow, delegate, enforce stopping rules | GPT-5.4 |
| Product Manager | `product-manager.agent.md` | PRD, user stories, testable acceptance criteria | Claude Opus 4.8 |
| Architect | `architect.agent.md` | Proportional technical design and implementation steps | GPT-5.4 |
| Software Engineer | `engineer.agent.md` | Implementation, regression tests, executable checks | GPT-5 mini |
| Implementation Reviewer | `implementation-reviewer.agent.md` | Read-only implementation audit | GPT-5.4 |
| Problem Solver | `problem-solver.agent.md` | Read-only diagnosis and proposed fixes | GPT-5.3-Codex |
| Tech Spec Reviewer | `tech-spec-reviewer.agent.md` | Read-only design critique before significant changes | GPT-5.4 |

### Customize a model

Keep model selection explicit in each file's YAML frontmatter:

```yaml
model: GPT-5.4 (copilot)
```

Use the qualified name recognized by your VS Code model picker. Check
[Copilot's supported models](https://docs.github.com/en/copilot/reference/ai-models/supported-models)
and your organization's policies. Model availability and usage allowances vary; these pins are
not a guarantee of access. If a model is unavailable, choose an available replacement explicitly
instead of relying on a silent fallback.

There is no automatic model-routing tier or additional settings file. You can also edit an
agent's instructions, but preserve the distinction between planning, implementation, and review.

## Compatibility

The agent files follow the [Copilot custom-agent format](https://code.visualstudio.com/docs/agent-customization/custom-agents).
They use `read`, `search`, `edit`, `execute`, and `agent` tool sets according to each role.
Reviewers and Problem Solver have only `read` and `search`; only the Engineer has terminal
execution. Product Manager and Architect can edit documents, but are instructed not to edit
application code. These instructions are not a filesystem sandbox.

The plugin uses the supported **Copilot-format manifest**, without an Agent Plugins `$schema`,
because its configurable `agents` path lets plugin and manual installations share the canonical
files. It bundles no hooks, executable extensions, skills, MCP servers, or background services.
Only the Engineer can execute tools during a user-requested workflow.

CLI smoke tests exercise the actual plugin and pinned models in an isolated configuration and
disposable project. The CLI resolves the qualified model names to its model IDs; the prompts
do not silently substitute different models.

**This prerelease is not a claim of VS Code/CLI parity.** VS Code plugin UI, model selection,
and delegated tool restrictions still require interactive acceptance. The full risk/repair
checklist is not exhaustively exercised by a smoke test. See the release notes for recorded
coverage and remaining limitations. No support for other AI tools or older host versions is claimed.

## Contributing and releases

Agent usage has no Node.js dependency. Maintainers use Node.js 22+, npm, and PowerShell 7+
for definition and plugin checks, regression tests, and release packaging:

```powershell
npm ci
npm run check
npm test
npm run package:release
```

See [contribution and release instructions](CONTRIBUTING.md) and the
[behavioral acceptance checklist](docs/acceptance-checklist.md). Structural checks do not prove
that an LLM follows a workflow. Unverified behavior is a stable-release blocker; prereleases
must disclose outstanding acceptance checks.

## Inspiration and license

[GEM Team](https://github.com/mubaidr/gem-team) inspired the proportional workflow, compact
handoff, and evidence-based completion ideas. DevPersona keeps its own prompts and seven-role
approach, without a scheduling engine, persistent orchestration state, or learning system.

DevPersona is available under the [MIT License](LICENSE).
