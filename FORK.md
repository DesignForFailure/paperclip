# About this fork

This repository is DesignForFailure's fork of [Paperclip](https://github.com/paperclipai/paperclip). The fork's feature work is on the `continuum` branch.

This fork's changes were written by DesignForFailure and Claude (Anthropic) as co-authors.

Paperclip itself is the work of its own authors and contributors. See [README.md](README.md) and [LICENSE](LICENSE).

## Using this fork

- Clone this repository and check out the `continuum` branch; the README's `git clone` and `npx paperclipai onboard` lines fetch the parent project's code, not this branch.
  ```sh
  git clone https://github.com/DesignForFailure/paperclip.git
  cd paperclip
  git checkout continuum
  ```
- Requirements as the README states them: Node 24.11 or newer and pnpm 9.15 or newer (the repository pins pnpm 9.15.4).
- Build order: `pnpm install --frozen-lockfile`, then `pnpm build`. Until the build has run, pnpm prints `Failed to create bin ... dist/...` warnings for workspace binaries; they are harmless at that stage.
- Tests: `pnpm test:run` runs its groups in order and stops at the first group that fails, so a failure in the first (general server) group hides the later ones. `pnpm test:run:general` and `pnpm test:run:serialized` do not help: general mode runs the three general groups in order and also stops at the first failing one, and serialized mode runs its 153 suites one by one and stops at the first failing suite. To see the later groups, run each general group on its own (`node scripts/run-vitest-stable.mjs --mode general --group general-server`, then `--group general-workspaces-a`, then `--group general-workspaces-b`; build the plugin SDK first as `test:run:general` does). There is no way to continue past a failing serialized suite except to run suites individually with `pnpm exec vitest run --project @paperclipai/server <file> --pool=forks --isolate`. Some server suites fail in a container for environmental reasons (embedded Postgres refuses to run as root, workspace-runtime and timing-sensitive tests), and three script test files need `jq`.
- The runner package builds a Rust binary, so `pnpm build` and `pnpm typecheck` also need a Rust toolchain (`cargo`).

## Security of this fork's changes

- Report a problem in the fork's own changes (the `continuum` branch) through a private GitHub security advisory on this repository if it is enabled, or otherwise open an issue that omits the sensitive details. Problems in Paperclip itself go to the parent project (see [SECURITY.md](SECURITY.md)).
- Runtime facts (`/api/companies/:companyId/runtime-facts`) are readable by every board user and every agent of the company, and each fact is free-form JSON of up to 64 KiB. Do not put secrets in a fact.
- The live-events socket sends every event of its company. Only standard agent keys and board credentials may open it; own-issues, task-bridge and skill-test keys are refused.
- The embedded database keeps its fixed password unless `PAPERCLIP_EMBEDDED_POSTGRES_PASSWORD_FILE` is set (see [docs/deploy/database.md](docs/deploy/database.md)). Set it on any machine that other users can log in to.

## Dependency judgements

Advisories that the dependency scan lists but that do not reach this build as configured. Re-check them when the named setting changes.

- `better-auth`: the server configures email and password sign-in and an optional workspace handoff plugin only. OAuth, magic-link and OAuth-proxy advisories do not apply until one of those plugins is enabled. The rate-limit advisory does apply.
- `proxy-addr`: the server trusts no proxy unless `TRUST_PROXY` is set. Re-check if `TRUST_PROXY` names IPv4-mapped IPv6 subnets.
- `vite`, `storybook`, `esbuild`, `@vitest/mocker`, `launch-editor`: development servers and tests only. Do not bind `pnpm dev:ui` or Storybook to a non-loopback address.
- `content-disposition`: `express` 5.3.0 uses `content-disposition` 2.x, which stops quoting token-safe filenames (`attachment; filename=notes.md` instead of `attachment; filename="notes.md"`) and broke the issue attachment routes' tests. The attachment route in `server/src/routes/issues.ts` therefore builds its header with `content-disposition` 1.0.1 (the version Express 5.2 used; installed under the name `content-disposition-v1`), so the header is unchanged from before. Switch back to Express's own `res.attachment` only together with a decision to accept the new header form.
- Copies the dependency update did not reach: `express` 5.2.1 (with `body-parser` 2.2.2 and `qs` 6.15.0) stays in the lockfile through `@modelcontextprotocol/sdk` 1.30.0 and `express-rate-limit`; older `zod` copies (4.4.3, 4.1.11, 3.25.76) stay through the ACP packages, the Claude agent SDK and other SDKs; `undici`, `fast-uri`, `hono` and `busboy` are unchanged. Whether the MCP SDK's `express` is reachable in this server has not been traced. A scan still lists these.
- `shell-quote`, `tar` in `packages/plugins/sandbox-providers/daytona`: that package has its own lockfile and is outside the workspace. Re-check if it is added to the workspace.

## Third-party notices

The repository root `LICENSE` names "Paperclip AI" as copyright holder; the README says "Paperclip Labs, Inc". Both are the parent project's wording and are left as they are. Bundled third-party material keeps its own licence files: `packages/shared/src/cliplab/LICENSE` (with `PROVENANCE.md`), `packages/adapters/hermes/LICENSE`, `ui/public/brands/**/LOBE-LICENSE`, and `ui/public/fonts/NOTICE.md` for the fonts. A built bundle must carry these files with it.
