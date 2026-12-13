# Developer Guide

This guide covers local setup, repository structure, and verification commands for `fast-xml-parser`.

## Local Setup

1. Ensure Node.js and npm are installed.
2. Clone your fork and install dependencies:

```bash
git clone https://github.com/<your-username>/fast-xml-parser.git
cd fast-xml-parser
npm install
```

## Project Structure

- `src/` - Core ESM source code (`fxp.js`, `fxp.d.ts`), XML parser (`src/xmlparser/`), validator (`src/validator.js`), XML builder (`src/xmlbuilder/`), and CLI (`src/cli/`).
- `spec/` - Jasmine test suites (`*spec.js`) and TypeScript typing tests (`spec/typings/typings-test.ts`).
- `lib/` - Generated CJS bundle and type definitions (`lib/fxp.cjs`, `lib/fxp.d.cts`).
- `benchmark/` - Performance benchmarks (`perfTest3.js`, `XmlParser.mjs`, `XmlBuilder.mjs`).
- `docs/` - Documentation and contribution notes.

## Build, Test, and Lint Commands

- `npm test` - Run the Jasmine test suite with `c8` coverage reporting.
- `npm run unit` - Run Jasmine unit tests directly without coverage.
- `npm run test-types` - Type-check `spec/typings/typings-test.ts` with `tsc --noEmit`.
- `npm run lint` - Run ESLint across `src/**/*.js`, `spec/**/*.js`, and `benchmark/**/*.js`.
- `npm run prettier` - Format `src/**/*.js` with Prettier.
- `npm run bundle` - Build the CJS bundle with Webpack (`webpack.cjs.config.js`).
- `npm run perf` - Run `benchmark/perfTest3.js`.

## Debugging Tips

- Run a single Jasmine spec file directly with `npx jasmine spec/<file>.js`.
- Run `npm run test-types` whenever public options or `src/fxp.d.ts` change.
- See [benchmark/README.md](./benchmark/README.md) before running or comparing parser/builder benchmarks.
