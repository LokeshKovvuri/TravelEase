# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Responsive UI smoke test

Build and run the local preview: `npm ci`, `npm run build`, then
`npm run preview -- --host 127.0.0.1 --port 4176`. In a separate terminal,
install Python Playwright (`python -m pip install playwright` and
`python -m playwright install chromium`), then run
`python tests/responsive_smoke.py`.

The test visits the login and registration screens and 12 protected routes at
320, 390, 768, 1024 and 1440 px, exercises password visibility, mobile navigation
and the external-provider confirmation. It uses mocked API data and blocks
third-party requests, so it never creates production accounts or bookings.
Optional: set `TEA_PREVIEW_SCREENSHOTS` to a local folder to capture selected
screens, or `TEA_CHROMIUM_PATH` to a compatible installed Chromium executable.
Run all frontend unit tests with `node --test tests/*.test.js`.
