# AnyGer's Sermons

A Spanish-first web app to follow English sermons live on a phone, built so my Spanish-speaking
parents can follow along at church. **Early development:** it has had little real-world testing.

Try it: https://barrientosgers.github.io/anygers-sermons/

## What it does

- Listens in English and shows large Spanish subtitles, read aloud through headphones.
- Shows quoted Bible verses from the public-domain Reina-Valera 1909.
- Lets each phone keep a list of church words the speech recognition gets wrong.
- Saves sermon text on the phone only, to reread or delete.

## Limits

- Translation is automatic and may contain errors.
- Needs internet and a browser with speech recognition. Tested mainly on one iPhone; not yet on Android.
- Free services have daily and monthly caps; when they run out, subtitles stay in English.

## Cost and privacy

Runs on free plans (GitHub Pages, Cloudflare Workers, DeepL). The phone's speech recognition may
send audio to Apple or Google, and DeepL may keep the text sent for translation. No audio is
recorded and no accounts or tracking are used. See the in-app Privacidad page.

How it fits together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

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
