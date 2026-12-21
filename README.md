# DevDaily Toolkit

A considered, local first workspace for everyday developer tasks. DevDaily brings ten small utilities into a cohesive dark first interface, with fast search and personal favorites.

## Features

- Text analyzer with character, word, sentence, paragraph, line, and reading time metrics
- JSON formatter, minifier, validator, and useful parse errors
- Cryptographically random configurable password generator and strength estimate
- Unicode safe Base64 and URL conversion
- UUID v4 generation in batches
- HEX, RGB, and HSL color conversion with preview
- Unix timestamp and date conversion with local, UTC, and ISO output
- Markdown editor with live preview
- Eight common text case transformations
- Search with `⌘/Ctrl + K`, favorites, recent tools, theme preference, and clipboard feedback

All conversions happen in the browser. Favorites, recents, and theme preference are stored in localStorage.

## Technology

Vite, modern JavaScript ES modules, HTML, CSS, and Node's built in test runner. No UI framework or runtime dependencies.

## Getting started

```sh
npm install
npm run dev
```

## Build and tests

```sh
npm test
npm run build
npm run preview
```

## Project structure

```text
src/logic.js       Pure utility functions
src/main.js        Application shell, views, and interactions
src/style.css      Design system, components, and responsive layouts
index.html         Vite entry document
 tests/logic.test.js Utility function tests
```

## Screenshots

Run `npm run dev` to view the dashboard and utility workspaces locally. Screenshots can be added here when captured in a browser.

## Usage

Choose a tool from the sidebar or directory. Use the search control or `⌘/Ctrl + K` to jump directly to a utility. Star tools to pin them to Favorites. The sun/moon control switches theme.

## Contributing

Keep utility calculations in `src/logic.js`, add regression tests for behavior in `tests/logic.test.js`, and keep interface changes consistent with the shared components and design tokens in `src/style.css`.
