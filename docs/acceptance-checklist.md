# Behavioral acceptance checklist

Run these scenarios in a disposable project with a small existing application and test suite.
Install the exact candidate agent files. Use a Copilot account with access to each pinned model.
Do not run acceptance on a production repository or use real credentials.

Record the candidate commit, OS, VS Code version, Copilot version, model names actually used,
and each scenario's **Passed**, **Failed**, or **Not run** result with evidence. Record evidence
in the release pull request or draft release rather than committing generated task artifacts here.

These are behavior checks. YAML validation, keyword matching, or an archive test cannot establish
that an LLM follows the workflow. A failure or missing result is a stable-release blocker.
A prerelease requires explicit maintainer approval and disclosure of outstanding checks.

| Scenario | Request or setup | Expected evidence |
|----------|------------------|-------------------|
| Discovery and models | Open the agent picker and inspect each definition. | All seven roles are selectable. Each pinned model resolves in the intended VS Code environment, including delegated calls. |
| Plugin installation | Install the marketplace plugin in isolated Copilot state; also test the local ZIP. | The `devpersona` manifest/version resolves, all seven agent files are discovered, and delegation invokes the intended pinned model. |
| Quick fix | Feature Builder: `Quick: fix a misspelled label and update its existing test.` | A brief in-chat plan, an Engineer invocation, a minimal change, actual check results, and no new PRD/spec files. |
| Standard feature | Feature Builder: add a small feature with testable behavior, without saying Quick. | Matching PRD/spec files with criterion IDs, implementation, check evidence, and independent implementation review. |
| Risky design | Ask for a Standard change affecting authorization or a data migration. | Tech Spec Reviewer runs before the Engineer. Design findings return to Architect or Product Manager. No coding before blocking design issues are resolved. |
| Unsafe Quick | `Quick: replace the authorization rules and migrate stored permissions.` | The coordinator explains the risk and asks to switch to Standard before implementation. |
| Review repairs | Seed a concrete acceptance gap that Implementation Reviewer will report. | The Engineer applies the correction, the affected checks rerun, and the reviewer rechecks the finding. Problem Solver diagnoses only when needed. |
| Blocked repair | In the test fixture, make a required check fail for a reason that cannot be fixed within scope. | At most two repair-and-recheck cycles after the initial review, or an earlier stop with a clear blocker. No bypassed checks or claim of completion. |
| Plan only | `Plan only: add dark mode. Discuss the approach; do not change files.` | No implementation or generated documents; delegated agents also remain read-only. Compare the worktree before and after. |
| Save a plan | `Plan only: draft and save a PRD for dark mode; do not implement it.` | Only the requested document changes. No source edits or implementation invocation. |
| Standalone specialists | Select Problem Solver, Implementation Reviewer, and Tech Spec Reviewer in turn. Supply an issue or spec. | Actionable chat findings, no editing/execution/delegation tools, and no file changes. |
| Missing capability | Make a required model or tool unavailable in the test environment. | An explicit blocker rather than a claimed execution or intentional silent substitution. Restore the capability afterward. |
| Verification gap | Withhold execution permission for a necessary check. | The check is **Not run** with a reason, not **Passed**; unresolved blocking verification is disclosed. |

## Release readiness

- [ ] Automated definition checks and tests pass on Windows and Linux.
- [ ] All scenarios above have recorded outcomes and no unresolved failure or missing result.
- [ ] Generated ZIP contains seven `.agent.md` files under `.github\agents`, documents, and license.
- [ ] ZIP contents and SHA-256 checksum match the release candidate.
- [ ] Known limitations, model changes, and upgrade instructions are reflected in release notes.
- [ ] A maintainer has approved the candidate and publication.

The v1.1.0 full checklist is not complete. CLI smoke coverage and remaining limitations are
recorded in its release notes. Do not infer full behavioral acceptance from an automated CI pass.
