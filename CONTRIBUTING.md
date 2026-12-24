# Contributing to fast-xml-parser

Thank you for contributing to `fast-xml-parser`! Please also review [docs/CONTRIBUTING.md](./docs/CONTRIBUTING.md) for project-specific Definition of Done and benchmark guidelines.

## Getting Started

1. Fork the repository on GitHub and clone your fork locally:

```bash
git clone https://github.com/<your-username>/fast-xml-parser.git
cd fast-xml-parser
npm install
```

2. Create a focused branch from `master`:

```bash
git checkout -b fix/short-description
```

## Commit & Pull Request Guidelines

- Keep each pull request focused on one logical change.
- Use clear, descriptive commit messages and reference the related issue number in the commit message or PR description (e.g. `Closes #123`).
- Add unit tests (including negative/edge cases) for bug fixes and new behavior.
- Run `npm test`, `npm run test-types`, and `npm run lint` locally before opening a pull request.
- Do not bump the package version, edit `CHANGELOG.md`, or regenerate release bundles in feature/fix PRs — maintainers handle releases.
- Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
