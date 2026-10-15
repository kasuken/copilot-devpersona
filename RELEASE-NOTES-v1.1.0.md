# Copilot DevPersona v1.1.0

**Simpler workflows, clearer responsibilities.**

**Prerelease - 2026-10-15.** Interactive VS Code acceptance is pending. This release is for
evaluating the new workflows and plugin packaging, not a declaration of cross-host parity.

DevPersona remains seven readable Markdown agents, with explicit per-role models and no
orchestration runtime.

## Highlights

- **Install as a plugin.** A lightweight manifest and marketplace index bundle the same seven
  agent files. No new service, runtime, or generated prompt copies.
- **Standard stays the default.** Requirements and design documents still guide feature delivery.
- **Quick is opt-in.** Small, low-risk changes can use an in-chat plan without generated documents.
- **Review designs earlier.** Risky designs receive feedback before implementation.
- **Make repairs explicit.** The Engineer implements fixes; Problem Solver diagnoses when needed.
- **Prepare document directories safely.** When `docs` is missing, the Engineer prepares only
  that directory before Product Manager and Architect save documents. Generic fallback agents
  are not a substitute for a missing capability.
- **Stop unproductive loops.** Each review gate permits two repair-and-recheck cycles, then reports blockers.
- **Use specialists directly.** All seven roles are available in the VS Code agent dropdown.
- **Keep model choices visible.** GPT-5.4 handles coordination, design, and review; Claude Opus 4.8
  handles requirements. GPT-5 mini and GPT-5.3-Codex retain implementation and diagnosis.
- **Respect read-only requests.** Planning and review do not authorize implementation.

## Installation and upgrades

Recommended CLI installation:

```powershell
copilot plugin marketplace add kasuken/copilot-devpersona
copilot plugin install devpersona@devpersona-marketplace
```

Use `/agent` to select a persona, or start `copilot --agent devpersona:feature-builder`.
Append `#v1.1.0` to the marketplace source when you want to pin this release.

The ZIP is also a locally installable plugin. It contains `plugin.json`, the marketplace index,
the seven definitions under `.github\agents`, usage documentation, and the MIT license. Its
SHA-256 checksum is included as a separate release asset.

Compare and merge agent files when upgrading from v1.0.0; do not replace your entire `.github`
folder or discard local model customizations. Use the agent dropdown rather than an `@` mention.

## Compatibility

Use a current Copilot CLI or VS Code with agent support and the pinned models available to your
account. VS Code plugin UI and delegated behavior have not been interactively accepted.

Metadata, model-presence, tool-policy, plugin/marketplace version, and archive-content checks
are automated. Real CLI smoke testing covers installation and selected agent workflows; it is
not exhaustive behavioral proof. See the documented acceptance results and outstanding checks
before adopting this prerelease. A stable release requires the remaining VS Code acceptance.

See the [README](https://github.com/kasuken/copilot-devpersona/blob/v1.1.0/README.md),
[changelog](https://github.com/kasuken/copilot-devpersona/blob/v1.1.0/CHANGELOG.md), and
[acceptance checklist](https://github.com/kasuken/copilot-devpersona/blob/v1.1.0/docs/acceptance-checklist.md).

## Acceptance coverage

CLI smoke tests ran on Windows with GitHub Copilot CLI **1.0.99-0**, isolated `COPILOT_HOME`
directories, and disposable fixtures. No real project files or normal plugin configuration
were changed by these smoke tests.

| Check | Observed result |
|-------|-----------------|
| Plugin discovery and local installation | `devpersona` v1.1.0 loads from the manifest and installs successfully. |
| Marketplace installation | `devpersona@devpersona-marketplace` installs from the local marketplace and uses the canonical source files. |
| Quick workflow | Coordinator uses GPT-5.4, delegates to `devpersona:engineer` using GPT-5 mini, changes only the requested source/test files, and runs passing tests without creating planning documents. |
| Standard workflow | Engineer prepares `docs`; Product Manager uses Claude Opus 4.8 to save a PRD; Architect uses GPT-5.4 to save the matching spec; Engineer uses GPT-5 mini to implement and pass six fixture tests; Implementation Reviewer uses GPT-5.4 and reports Ready. Only the named specialist profiles are invoked. |
| Standalone diagnosis | Problem Solver resolves to GPT-5.3-Codex, reads the fixture, proposes the correct fix, marks checks not run, and makes no changes. |
| Plan-only delegation | Architect runs on GPT-5.4 with read-only constraints; no files or documents change. |
| Unsafe Quick | Authorization/migration request stops for Standard approval without changing files. |
| Standalone design review | Tech Spec Reviewer returns a proportional read-only assessment without executing commands or changing files. |

The initial Standard smoke exposed missing-directory handling and unbounded generic fallback
delegation; both paths were corrected and the Standard fixture was rerun before release.

**Outstanding:** interactive VS Code installation/UI and model/delegation acceptance, exhaustive
repair-limit and unavailable-capability scenarios, and cross-host parity. These remain
stable-release blockers; this prerelease does not mark the full checklist complete.
