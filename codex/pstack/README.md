# pstack for Codex

[简体中文](README.zh-CN.md)

Build six opt-in skills from the [pstack 0.15.51 snapshot](https://github.com/cursor/plugins/tree/7ec19946f5c1ff5b82155f0b52f60f3c57781abe/pstack) in this fork. The adapter runs offline with Node 22 or later. It leaves Cursor sources and generated Claude Code files untouched.

## Try it in a disposable project

From the repository root, use a new output directory with an existing parent. These commands work in PowerShell and POSIX shells. Pick a fresh sibling name if the example path already exists.

```sh
node --test codex/pstack/build.test.mjs
git init ../pstack-demo
mkdir ../pstack-demo/.agents
node codex/pstack/build.mjs ../pstack-demo/.agents/skills
```

Open a new Codex session in the demo project. Use `$pstack-benchmark-checklist` to review a measurement. If a project already has a skills directory, generate elsewhere and copy only the desired folders after checking for name conflicts. Keep each LICENSE. No global installation, hooks or background jobs are required.

| Explicit invocation | Purpose |
| --- | --- |
| `$pstack-benchmark-checklist` | Check equivalent work, bottlenecks and repeatability before reporting performance. |
| `$pstack-blast-radius` | Test a change against downstream consumers and hidden assumptions. |
| `$pstack-create-verification-skill` | Create and exercise a project verification recipe under `.agents/skills/`. |
| `$pstack-maintain-verification-skill` | Compare each documented feature with source and live behavior in one session. |
| `$pstack-principle-make-operations-idempotent` | Review retries and interrupted operations. |
| `$pstack-principle-test-behavior-not-implementation` | Check whether tests detect visible regressions and tolerate refactors. |

## Scope and updates

The adapter sets [Codex explicit invocation](https://developers.openai.com/codex/skills/) in each skill's `agents/openai.yaml`. It translates paths and skill references, removes dependencies on multi-model review and uses a single reviewer for maintenance. It omits poteto-mode, automatic shipping, worktree cleanup and Cursor services. Follow workspace permissions and use isolated test data. Discovery alone cannot validate an application's behavior.

The source list in `sources.json` pins SHA-256 digests over UTF-8 text with LF endings. On update, inspect the upstream changes and license, review the translation rules, refresh the revision, version and affected digests, and run tests again. Verify discovery in a fresh project and exercise a representative task before adopting the update. The build refuses an existing destination. Keep the previous generated copy for rollback until the new one passes.
