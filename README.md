# Stepwise

Learn to program step by step, in the browser: write a small program, then watch a robot run it on a grid, one instruction at a time.

Stepwise is meant for beginners, from high school on, in class or on their own. Its language reads like Python (indentation, `if` / `else if` / `else`, `while`, functions and variables) and every error points to its line with a message written for a beginner. The language is interpreted in Rust, compiled to WebAssembly; the interface is written in TypeScript with Svelte. Everything runs in the browser: no account, no server.

The project is being built: see [specs.md](specs.md) for what the application does, and [roadmap.md](roadmap.md) for its progress.

## Browsers

Stepwise is made for a computer, in a window of at least 1280 × 720 pixels. Its tests run in Chromium, Firefox and WebKit, the engine of Safari. It has not been tested on a real Mac yet: not in Safari itself, with VoiceOver or with the Cmd shortcuts.

## Layout

- `crates/core`: the language (lexer, parser, checker, step-by-step interpreter) and the map, a plain Rust library.
- `crates/wasm`: the bridge that exposes the core to the interface, compiled to WebAssembly.
- `web`: the interface, a SvelteKit application in TypeScript built as a static website; its texts in `web/locales/`.

## Requirements

- Rust 1.93 or later (stable toolchain, see `rust-toolchain.toml`, which also installs the `wasm32-unknown-unknown` target)
- The `wasm-bindgen` command-line tool, at the exact version of the `wasm-bindgen` crate in `Cargo.toml`: `cargo install wasm-bindgen-cli --version <version> --locked` (the build gives the command with its version when the tool is missing or at another version)
- Node.js 24 or later, with npm

## Build

```sh
cd web
npm install
npm run dev     # the website at http://localhost:5173, the core built in debug
npm run build   # the static website in web/build, the core optimized
```

Each command builds the core to WebAssembly first (`npm run wasm`, see `web/scripts/build-wasm.ts`), and stops at once if the `wasm-bindgen` tool isn't at the version of the crate.

## Development

The Rust code, from the root of the repository:

```sh
cargo fmt --all
cargo clippy --workspace --all-targets --all-features -- -D warnings
cargo clippy --workspace --all-features --target wasm32-unknown-unknown -- -D warnings
cargo test --workspace --all-features
```

The interface, from `web/`:

```sh
npm run format   # Prettier
npm run lint     # Prettier and ESLint
npm run check    # svelte-check: TypeScript and Svelte
npm test         # Vitest
```

ESLint reads the types of the module generated from the core. On a copy just cloned, an editor shows its errors in every file that reads the core until `npm run wasm` has run once, or `npm run lint`, `npm run check` or `npm test`, which run it first.

## Deployment

Stepwise is a static website, published on GitHub Pages at <https://stepwise.sylent.tools/> at each merge into `main` (see [GitHub Pages usage](docs/github-pages-usage.md)). A version tag, such as `v0.1.0`, names a version: it matches `version` in `[workspace.package]` of `Cargo.toml`.

## License

Copyright (C) 2026 Aunim HASSAN

Stepwise has two licenses, each for its own files:

- **The code** is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, version 3 only (`AGPL-3.0-only`, see [LICENSE](LICENSE)). It comes without any warranty; see the license for details. A copy, modified or not, stays under the same license with its source code, and a modified copy put online offers its source code to its players.
- **The content**, the levels with their texts and their solutions, and the drawings of the world elements, of the logo and of the wordmark of Sylent, is licensed under the Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International license (`CC BY-NC-ND 4.0`, see [LICENSE-CONTENT](LICENSE-CONTENT), which lists its files): it may be shared with credit, for a non-commercial purpose only, and never once modified, translations included.

The fonts in `web/static/fonts/` keep their own license, the SIL Open Font License 1.1, whose text lies beside each font.

**Teachers and trainers**, and the schools and companies they teach for, may also use Stepwise and its content in their live lessons, paid ones included: the additional permission at the top of [LICENSE-CONTENT](LICENSE-CONTENT) says what it covers.

For a use that neither license nor this permission allows, a translation for instance, ask the author by opening an issue.
