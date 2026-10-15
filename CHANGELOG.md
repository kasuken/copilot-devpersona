# Changelog

## [1.1.0] - 2026-10-15 (prerelease)

### Added

- Explicitly requested Quick workflow for small, low-risk changes, without mandatory documents.
- Model assignment for Feature Builder, standalone access to all seven agents, and compact handoffs.
- Agent-definition validation, regression tests, and CI on Windows and Linux.
- Behavioral acceptance checklist, versioned agent ZIP packaging, and a manual draft-release workflow.
- Windows setup instructions, upgrade guidance, and an MIT license.
- Copilot agent plugin and marketplace index, sharing the seven canonical agent definitions.
- Plugin metadata/version checks, marketplace installation guidance, and real CLI workflow smoke tests.

### Prerelease limitations

- Interactive VS Code plugin/UI acceptance remains pending.
- CLI smoke coverage is not exhaustive proof of all risk gates, repair limits, or host parity.

### Changed

- Keep Standard as the default documentation-first workflow.
- Run risk-appropriate technical design review before implementation.
- Send implementation findings back to Software Engineer, using Problem Solver only for diagnosis.
- Stop after at most two repair-and-recheck cycles per gate and report outstanding blockers.
- Prepare a missing `docs` directory through Software Engineer before handing off document creation;
  prohibit generic fallback agents and model overrides during coordination.
- Limit reviewers and Problem Solver to read-only tools; remove unrelated tool capabilities.
- Pin GPT-5.4 for coordination, design, and review, and Claude Opus 4.8 for requirements.
  Retain GPT-5 mini for implementation and GPT-5.3-Codex for diagnosis.
- Require evidence for checks and distinguish passed, failed, and unexecuted checks.
- Correct the agent count, file extensions, invocation guidance, and compatibility claims.

## [1.0.0] - 2026-02-22

- Initial release with seven agent definitions and a documentation-first feature workflow.
- Product requirements, technical design, implementation, review, and diagnostic personas.

[1.1.0]: https://github.com/kasuken/copilot-devpersona/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/kasuken/copilot-devpersona/releases/tag/v1.0.0
