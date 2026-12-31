# AnyGer's Sermons

A Spanish-first web app to follow English sermons live on a phone, built so my Spanish-speaking
parents can follow along at church. **Early development:** it has had little real-world testing.

Try it: https://barrientosgers.github.io/anygers-sermons/

<img src="docs/img/demo.png" alt="Demo: the Empezar screen, then Spanish subtitles with a Juan 3:16 verse card" width="300" />

The demo uses made-up sentences and a stand-in translation, not a real sermon.

## What it does

- Listens in English and shows large Spanish subtitles, read aloud through headphones.
- Shows quoted Bible verses from the public-domain Reina-Valera 1909.
- Lets each phone keep a list of church words the speech recognition gets wrong.
- Saves sermon text on the phone only, to reread or delete.

## Limits

- Translation is automatic and may contain errors.
- Needs internet and a browser with speech recognition. Tested on one iPhone, at home. Not yet tested in a church service, on Android, or by the people it
  was built for.
- Free services have daily and monthly caps; when they run out, subtitles stay in English.

## Cost and privacy

Runs on free plans (GitHub Pages, Cloudflare Workers, DeepL). The phone's speech recognition may
send audio to Apple or Google, and DeepL may keep the text sent for translation. No audio is
recorded and no accounts or tracking are used. See the in-app Privacidad page.

How it fits together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). This project is not affiliated
with Apple, Google, DeepL, Cloudflare, GitHub or any church translation company.

Built with AI assistance and reviewed by a human.

[MIT license](LICENSE). The Reina-Valera 1909 text is public domain
([source](docs/BIBLE_SOURCE.md)).

## Run your own copy

You need free GitHub, Cloudflare and DeepL API accounts.

1. Fork this repository.
2. In `worker/wrangler.jsonc`, set `ALLOWED_ORIGINS` to your site, for example
   `https://YOURNAME.github.io`, and keep the limits under your DeepL plan's.
3. Deploy the Worker and store your key (it is typed at the prompt, never saved in a file):
   `bash scripts/deploy-worker.sh deploy`, then
   `bash scripts/deploy-worker.sh secret put DEEPL_API_KEY`.
4. In `.github/workflows/pages.yml`, set `VITE_WORKER_URL` to your Worker's address.
5. In the repository settings, set Pages to "GitHub Actions", then run the Pages workflow.

## Develop

Needs Node 22.12+ and [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`).

```sh
npm install
npm run dev        # local preview
npm run check      # lint, types, unit tests, build, licenses, secret scan
npx playwright install chromium webkit   # once
npm run test:e2e   # browser tests
```
