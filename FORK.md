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
- Tests: `pnpm test:run`. The embedded-Postgres suites do not run as root, and one script test needs `jq`.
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
- `shell-quote`, `tar` in `packages/plugins/sandbox-providers/daytona`: that package has its own lockfile and is outside the workspace. Re-check if it is added to the workspace.

## Third-party notices

The repository root `LICENSE` names "Paperclip AI" as copyright holder; the README says "Paperclip Labs, Inc". Both are the parent project's wording and are left as they are. Bundled third-party material keeps its own licence files: `packages/shared/src/cliplab/LICENSE` (with `PROVENANCE.md`), `packages/adapters/hermes/LICENSE`, `ui/public/brands/**/LOBE-LICENSE`, and `ui/public/fonts/NOTICE.md` for the fonts. A built bundle must carry these files with it.
