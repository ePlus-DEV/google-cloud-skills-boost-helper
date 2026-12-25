# Contributing

Thank you for your interest in contributing. Please read this guide before submitting issues or pull requests.

---

## Reporting Issues

Use the [GitHub issue tracker](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/issues) to report bugs or request features.

When filing a bug report, include:

- Browser name and version
- Extension version
- Steps to reproduce
- Expected vs. actual behavior

---

## Contributing Code

### Requirements

- **Node.js** ≥ 24
- **Yarn** (the project uses Yarn — do not use npm or pnpm)
- macOS, Windows, or Linux

### Setup

```bash
git clone https://github.com/ePlus-DEV/google-cloud-skills-boost-helper.git
cd google-cloud-skills-boost-helper
yarn install
```

### Development

```bash
yarn dev            # Chrome (hot-reload)
yarn dev:firefox    # Firefox (hot-reload)
```

The extension is output to `.output/chrome-mv3/` and reloads automatically on file changes.

On Windows with NVM for Windows, select Node 24 with `nvm use 24` before
running VS Code tasks. The tasks prioritize `NVM_SYMLINK` over other Node
installations (including Laragon), invoke Yarn through Corepack so Laragon's
Yarn shim cannot select its bundled Node, and stop chained commands if the first fails.
Tasks follow the active NVM version; they do not switch the system-wide version.

### Before Submitting a PR

All of the following must pass:

```bash
yarn compile          # TypeScript type check
yarn test:coverage    # CI-equivalent tests and 60% coverage gate
yarn build            # Production Chrome build
```

### Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR.
- Target the `dev` branch, not `main`.
- Write or update tests for any changed logic in `services/` or `utils/`.
- Commit messages should follow [Conventional Commits](https://www.conventionalcommits.org/):

  ```text
  feat: add arcade milestone badge
  fix: correct profile URL canonicalization for qwiklabs.com
  chore: bump wxt to 0.21.0
  ```

- PRs that fail `yarn compile`, `yarn test:coverage`, or `yarn build` will not be reviewed.

### Project Structure

| Path           | Purpose                                                      |
| -------------- | ------------------------------------------------------------ |
| `entrypoints/` | WXT entrypoints (background, content script, popup, options) |
| `services/`    | All business logic — keep UI-free                            |
| `components/`  | DOM element factories for content script UI                  |
| `utils/`       | Pure utility functions                                       |
| `types/`       | Shared TypeScript types                                      |
| `tests/`       | Vitest unit tests mirroring `services/` and `utils/`         |

---

## Permission review before merge and release

- Remember the 1.3.6 incident. Chrome disabled existing installations pending consent after the update expanded site access. A successful build, store review or clean install cannot establish upgrade safety.
- Before merging changes that can affect permissions and before every release tag, compare each production ZIP's generated manifest with the last version actually published for that browser. Record both versions and the diff (including no changes) in the PR. Check required and optional permissions, host permissions, content script matches and exclusions, and runtime site registrations. Include domain aliases, schemes and wildcards.
- For expanded access, document the feature, minimum scope, alternatives and behavior if denied. Prefer optional access requested on user action when feasible. Never silently promote optional access to required access.
- Test an in-place upgrade with the same extension ID on each affected browser. Keep the previous installation and its data. Record warnings, enabled state, retained settings and feature behavior after consent or refusal. Use Chrome's [permission warning guidelines](https://developer.chrome.com/docs/extensions/develop/concepts/permission-warnings).
- Block merge and tagging if the baseline or required checks are missing. If users may face a new prompt or disablement, explain the impact to the maintainer and obtain explicit approval for that risk before proceeding. Prepare release notes and a user notice with the reason, affected sites, reactivation steps and rollback plan. General release approval alone does not cover an undisclosed permission change.

## Building for Release

```bash
yarn build          # Chrome production build
yarn build:firefox  # Firefox production build
yarn zip            # Package Chrome build → .zip
yarn zip:firefox    # Package Firefox build → .zip
```

Output artifacts are placed in `.output/`.

---

This project is not affiliated with or endorsed by Google.
