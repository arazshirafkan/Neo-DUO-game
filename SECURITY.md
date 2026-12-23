# Security Policy

## Supported release

The project has not published a stable 1.0.0 release yet. Security fixes are currently applied to the active development branch and the next release candidate.

## Reporting a vulnerability

Please do not publish exploitable vulnerabilities, private data, or proof-of-concept attacks in a public issue.

Use GitHub's private vulnerability reporting / Security Advisory flow for this repository if it is enabled. If private reporting is unavailable, contact the repository owner privately through GitHub and include:
- A concise description of the affected component and impact.
- Reproduction steps that do not expose real user data.
- The affected commit or release, browser, and operating system.
- A suggested mitigation, if known.

Allow time for triage and a fix before public disclosure.

## Data and application boundaries

- ARAZ DUO is a static, local-first browser application. The initial product does not require an account or application backend.
- Game sessions and preferences are stored using browser-local storage/IndexedDB adapters. Users should not treat browser storage as encrypted vault storage.
- The service worker only handles same-origin GET requests inside its registration scope. It caches static application files; it must not cache external requests or application write operations.
- Never commit API keys, credentials, private user data, local environment files, or production secrets.
- Third-party dependencies are locked in `package-lock.json`, audited in CI for production dependencies, and included in a scheduled full dependency audit.
