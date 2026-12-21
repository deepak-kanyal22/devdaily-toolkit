# DevDaily Toolkit

DevDaily Toolkit is a local first workspace for everyday developer tasks. Eighteen utilities share one searchable directory, command palette, and consistent dark first interface. All tool processing happens in the browser.

## Utilities

- Text analysis with character, word, sentence, paragraph, line, and reading-time counts
- JSON format, minify, validate, and parse error feedback
- Secure random password generation and a basic strength estimate
- Unicode-safe Base64 and URL conversion
- UUID v4 generation in batches
- HEX, RGB, and HSL color conversion with a live preview
- Unix timestamp and date conversion with local, UTC, and ISO output
- Markdown editing with live preview
- Eight common text case transformations
- HTML formatter and minifier
- CSS formatter and minifier
- Conservative JavaScript whitespace and comment minifier (does not rename variables or optimize code)
- Live regular expression tester
- Line based text diff checker
- JWT header and payload decoder (does not verify signatures or claims)
- HTML entity encoder and decoder
- Binary, decimal, octal, and hexadecimal number conversion

## Workspace features

- Global command palette with `⌘/Ctrl + K`
- Category filters and pinned utilities
- Recent tools and local visit counts
- Tool history with timestamps
- Saved snippets
- Customizable dashboard sections
- Light and dark themes
- Export and import of local preferences and activity
- Clipboard feedback

User preferences, snippets, and activity stay in the current browser's local storage unless exported by the user.

## Technology

Vite, modern JavaScript ES modules, HTML, and CSS. No UI framework or runtime dependencies. Development checks use ESLint, Prettier, Node's built in test runner, and Playwright.

## Getting started

```sh
npm install
npm run dev
```

## Checks

```sh
npm run lint
npm run format:check
npm test
npm run test:e2e
npm run build
```

Playwright requires its Chromium browser once per machine:

```sh
npx playwright install chromium
```

## Project structure

```text
src/logic.js              Shared metadata and original utility logic
src/advanced.js           Formatting, diff, regex, JWT, and base conversion logic
src/main.js               Application shell, workspaces, and interactions
src/style.css             Design system, components, and responsive layouts
 tests/logic.test.js       Original utility unit tests
 tests/advanced.test.js    Expanded utility unit tests
e2e/toolkit.spec.js       Browser interaction and responsive smoke tests
playwright.config.js       Local test server and browser configuration
eslint.config.js          JavaScript quality checks
```

## Screenshots

Run `npm run dev` to view the dashboard and utility workspaces locally. Screenshots can be added here when captured in a browser.

## Contributing

Keep calculations and transformations in `src/logic.js` or `src/advanced.js`, add regression tests for utility behavior, and use the shared workspace patterns and design tokens for interface changes. Run the full checks above before submitting changes.
