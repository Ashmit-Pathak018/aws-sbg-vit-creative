# Contributing to AWS SBG VIT Creative

Welcome! This is a collaborative creative website, not a place to experiment directly on the stable branch. Read [AGENTS.md](AGENTS.md), [architecture](docs/ARCHITECTURE.md) and [design guidelines](docs/DESIGN.md) before changing an animation or section.

## Mandatory workflow: branch, test, PR, review, merge

**Do not push directly to main.** Every feature, fix, design change and documentation update must have its own branch and pull request. Never force-push main, bypass required checks or merge unreviewed code.

1. Clone the repository using your authorized GitHub account. Install Node.js 22.12+ and run `npm ci`.
2. Synchronize main and create a branch:

   ```bash
   git switch main
   git pull --ff-only origin main
   git switch -c feature/technical-domains
   ```

3. Make focused changes on your branch. Use names such as `feature/...`, `fix/...`, `docs/...` or `refactor/...`.
4. Run the site with `npm run dev -- --port 4208`. Run `npm run build`, the relevant tests and visual checks. Fix regressions before opening a PR.
5. Review your diff and commit only intended files:

   ```bash
   git status
   git diff
   git add <changed-files>
   git commit -m "Add technical domains interaction"
   git push -u origin feature/technical-domains
   ```

6. On GitHub, open a pull request from your branch into main. Request review from a club maintainer. Include what changed, why, test results, before/after screenshots or clips for visual changes, and any known limitations.
7. Address feedback on the same branch. Merge only after at least one maintainer approval and successful applicable checks. Delete the merged branch afterward and synchronize local main.

If main changes during your work, integrate the latest main into your feature branch and resolve conflicts there. Do not resolve conflicts by overwriting other contributors' work. A maintainer should coordinate any urgent rollback using a revert PR.

## Review checklist

- [ ] Changes are scoped to the intended task.
- [ ] Production build passes; browser console and shader errors checked.
- [ ] Desktop, mobile-sized layout, reduced motion and relevant keyboard interactions checked.
- [ ] Reverse scrolling, rapid clicks and interrupted animations tested where affected.
- [ ] Visual changes compared with baseline; no regression in previous sections.
- [ ] No secrets, unapproved media, generated builds, screenshots or local research files staged.
- [ ] External code/assets are licensed and attribution updated.
- [ ] Documentation and changelog updated when appropriate.

See [architecture](docs/ARCHITECTURE.md) for scroll and rendering dependencies. Some tests are historical and others require local review assets; report what actually ran, rather than implying all tests passed.

## Maintainers

Configure GitHub branch protection or rulesets for main where the repository plan supports them: require a PR, at least one approval, appropriate status checks once configured, and block force pushes and deletion. The written policy applies even if automatic enforcement is unavailable. Do not bypass it for routine changes.

Keep the repository private until the club approves publication and rights are confirmed. Discuss major dependencies, architecture changes and public licensing with maintainers first.
