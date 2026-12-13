# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-13

### Breaking Changes

- **Package Entrypoint (`exports`) & `kebab-case` Output Files:** Added `"exports"` to `package.json` and renamed source/compiled modules to `kebab-case`. Consumers must import from the package root (`@erdemayaz/bitig`) rather than deep `dist/*` subpaths.
- **CLI Default Language (`en`):** `bitig init` now generates `book.json` (`language: "en"`) and chapter templates in English by default, and `CliLocale` defaults/falls back to `"en"` instead of `"tr"`.
- **Node.js Engine Requirement:** Declared `"engines": { "node": ">=20.0.0" }` in `package.json`.
- **Puppeteer Upgrade (`^26.1.0`):** Upgraded `puppeteer` from `^22.11.0` to `^26.1.0` (loaded dynamically as ESM via `loadPuppeteer`).

### Added

- **MCP Server (`bitig mcp`):** Added built-in Model Context Protocol server supporting both `stdio` and Bearer-authenticated Streamable HTTP transports, modular tools (`project`, `structure`, `inspection`, `ai-workflow`), resources, and prompts, plus `WorkspaceResolver` path-traversal protection.
- **Decoupled TypeScript SDK:** Separated core SDK classes from CLI dependencies with `ILogger` / `noopLogger` injection, exported `DevServer` and `BookManager.initProject`, and added in-memory `DiagnosticsManager.reportDiagnosticsData`.
- **Structured Error Hierarchy:** Added `BitigError`, `BitigErrorCode`, and 21 domain-specific subclasses under `src/errors/` (`ConfigNotFoundError`, `ChapterNotFoundError`, `AccessDeniedError`, etc.).
- **Quality & Standards:** Added ESLint 9 (`no-console` guard for core SDK), `.editorconfig`, `clean` / `prebuild` / `check` npm scripts, and end-to-end subprocess integration tests for CLI and MCP.

### Changed & Fixed

- Standardized all CLI validation and error messages under `CliLocale` (`en`, `tr`, `de`, `es`, `fr`).
- Closed keep-alive HTTP sockets cleanly in `DevServer.stop()`.
- Resolved all high-severity production dependency vulnerabilities (`npm audit --omit=dev` reports 0 vulnerabilities).
