# AnyGer's Sermons

A Spanish-first web app to follow English sermons live on a phone. **Early development:** it can
listen, show Spanish subtitles and read them aloud; it has had little real-world testing. Translations will be automatic and may contain errors.

Built with AI assistance and reviewed by a human.

## Develop

Needs Node 22.12+ and [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`).

```sh
npm install
npm run dev        # local preview
npm run check      # lint, types, unit tests, build, licenses, secret scan
npx playwright install chromium webkit   # once
npm run test:e2e   # browser tests
```
