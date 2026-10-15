# Contributing

Keep DevPersona small: readable role instructions, explicit models, and no runtime dependency
for people using the agents. Changes should solve an observed workflow problem rather than
add another orchestration layer.

## Development checks

Clone the source repository (the agent-only release ZIP does not contain maintenance tooling).
Install Node.js 22+ and PowerShell 7+, then run from the repository root:

```powershell
npm ci
npm run check
npm test
```

The only npm dependency is development-only YAML parsing. Checks validate frontmatter, stable
names, explicit qualified models, standalone visibility, role-specific tools, coordinator
references, and plugin/marketplace metadata. Tests cover invalid definitions and package contents. They do not invoke paid models
or prove that agents follow the prompts.

Model assignments can change without changing the validator. Intentional role or tool-policy
changes require an update to `scripts\validate-agents.mjs` and corresponding tests.
Use the [current VS Code format](https://code.visualstudio.com/docs/agent-customization/custom-agents).
Do not add editing, execution, or delegation capabilities to read-only specialists.
The root `plugin.json` and `.github\plugin\marketplace.json` use `.github\agents` directly.
Keep their versions aligned with `package.json`; never maintain separate generated agent copies.

For local plugin discovery without modifying your normal CLI installation:

```powershell
copilot --plugin-dir C:\path\to\copilot-devpersona plugin list --json
```

For full installation smoke tests, set `COPILOT_HOME` to an isolated configuration directory and
use a disposable project. Real workflow tests consume model usage and must be run explicitly,
not as part of `npm test`. Never copy credentials into the repository or publish raw session logs.

For a pull request, explain the workflow problem, the smallest proposed change, and the checks
performed. Update related examples and the changelog. Do not include secrets, private prompts
from other projects, or generated task documents.

## Behavioral acceptance

Follow [the checklist](docs/acceptance-checklist.md) in a disposable test project with the
candidate agents installed. Record the candidate commit, VS Code/Copilot versions, actual models,
scenario outcomes, and evidence in the release pull request or draft release.
Never mark a scenario passed solely because the prompt contains the expected instructions.

## Preparing a release

1. Agree the scope and license. Update `package.json`, `plugin.json`, the marketplace index, the changelog, and matching
   `RELEASE-NOTES-v<version>.md`. Keep `package-lock.json` consistent using `npm install`.
2. Run development checks and behavioral acceptance on the candidate. For a stable release,
   resolve all acceptance blockers before tagging. A prerelease may leave interactive acceptance
   outstanding only with explicit maintainer approval and clear limitations in its notes.
3. Replace the changelog's `Unreleased` label with the release date and point its comparison link
   at the release tag. Obtain maintainer approval, then commit and tag that reviewed revision.
4. Build the ZIP with `npm run package:release`. It includes hidden `.github` agent paths and
   produces a SHA-256 checksum in `dist`. Existing outputs are not overwritten; choose another
   directory with `pwsh -NoProfile -File scripts\package-release.ps1 -OutputDirectory C:\Temp\devpersona-v1.1.0`.
5. After explicit authorization, push the reviewed commit and tag. Run **Draft release** in
   GitHub Actions with that tag. Select prerelease, or confirm complete behavioral acceptance
   when preparing a stable release. The workflow
   verifies the version, reruns automated checks, and creates a **draft**, never a public release.
6. Review the draft's notes, archive, and checksum. Publish manually only after final approval.

The workflow requires an existing tag whose version matches `package.json`; it does not create
commits or tags. Agents are not instructed to commit or publish automatically.
