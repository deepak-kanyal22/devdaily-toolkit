# DevDaily Toolkit

DevDaily Toolkit is a local first workspace for everyday developer tasks. Its 28 utilities share a searchable directory, command palette, persistent favorites, and a cohesive dark first interface. Payloads and files are processed in the browser.

## Utilities

### Everyday toolkit

- Text analysis with character, word, sentence, paragraph, line, and reading-time counts
- JSON format, minify, validate, and parse error feedback
- Secure random password generation and a basic strength estimate
- Unicode-safe Base64 and URL conversion
- UUID v4 generation in batches
- HEX, RGB, and HSL color conversion with live preview
- Unix timestamp and date conversion with local, UTC, and ISO output
- Markdown editor with live preview and eight case transformations
- HTML and CSS formatter/minifiers
- Conservative JavaScript whitespace and comment minifier (does not rename variables or optimize code)
- Live regex tester and line based text diff checker
- JWT header and payload decoder (does not verify signatures or claims)
- HTML entity converter and binary/decimal/octal/hexadecimal base converter

### New utilities

- **SQL formatter:** SQL keyword formatting and whitespace minification; quoted values and comments are preserved. It checks unterminated quotes/comments and unbalanced parentheses. It is a formatter, not a database-specific semantic query validator.
- **Cron expression generator:** Standard five-field cron validation, presets, field inputs, and upcoming runs calculated with `cron-parser`. Results use UTC. Month and weekday names and nonstandard cron extensions are not accepted.
- **HTTP status explorer:** Searchable reference of common informational, success, redirection, client error, and server error response codes with descriptions and examples.
- **Markdown table generator:** Editable cells, dynamic rows and columns, alignment, escaped pipes, and live output/preview.
- **SVG optimizer:** Removes scripts, event handlers, embedded documents, external resource references, stylesheets, animations, comments, and metadata before preview. Removing styles or animation can change appearance. External SVG resources are intentionally not retained.
- **Chmod calculator:** Numeric and symbolic conversion for standard owner/group/other permissions only. Special permission bits are unsupported.
- **Mock JSON generator:** Fictional users, products, orders, and employee presets plus custom nested JSON shapes. An explicit seed makes output reproducible; blank seed generates fresh values. Names, phone numbers, email domains, and addresses are fictional examples.
- **Data URI generator:** Local PNG, JPEG, GIF, WebP, and SVG conversion up to 5 MB. SVG previews use sanitized markup. Data URIs are generated as Base64 text.
- **Webhook payload viewer:** Local inspection of JSON and plain text payloads up to 2 MB. It is not a live receiver and does not log payloads.
- **JSON Schema validator:** Ajv-backed Draft 7 validation for JSON data and schemas, including the common type, object, array, enum/const, string, and numeric constraints. Remote schema references and custom formats are not configured.

## Workspace features

- Global command palette with `⌘/Ctrl + K`
- Category filters and pinned utilities
- Timestamped recent tools, local visit counts, and tool history
- Saved snippets
- Customizable dashboard sections
- Light and dark themes
- Export and import of local preferences and activity
- Clipboard feedback

Local settings, snippets, and activity stay in browser storage unless explicitly exported.

## Technology and dependencies

The application uses Vite, vanilla JavaScript ES modules, HTML, and CSS. It has no UI framework. Runtime dependencies for the new parsing features are:

- `sql-formatter` for token-aware SQL formatting
- `cron-parser` for cron validation and real UTC occurrence calculation
- `ajv` for JSON Schema Draft 7 validation

Development checks use ESLint, Prettier, Node's built in test runner, and Playwright.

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

Playwright requires Chromium once per machine:

```sh
npx playwright install chromium
```

## Project structure

```text
src/logic.js                 Utility registry and shared original utility logic
src/advanced.js              Original formatter, diff, regex, JWT, and base logic
src/workspaces.js            Original utility workspace templates
src/expansion/workspaces.js  Ten new utility workspace templates
src/expansion/controller.js  Interactions for the new utility workspaces
src/expansion/developer.js   HTTP, tables, chmod, mock data, files, webhook, SVG logic
src/expansion/sql.js         SQL formatting and lexical validation
src/expansion/cron.js        Cron validation and occurrence calculation
src/expansion/schema.js      Draft 7 JSON Schema validation
src/style.css                Existing application styles
src/expansion.css            Responsive styles for the new workspaces
tests/                       Node unit tests for utility logic
e2e/                         Playwright interaction, security, and responsive checks
```

## Screenshots

Run `npm run dev` to view the dashboard and utility workspaces locally. Screenshots can be added here when captured in a browser.

## Contributing

Keep calculations and transformations in focused modules under `src/expansion/`, add regression tests for utility behavior, and reuse the existing workspace patterns and design tokens. Run the full checks above before submitting changes.
