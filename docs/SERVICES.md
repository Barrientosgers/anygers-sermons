# Free services: limits, terms and browser support

Checked **2026-12-24** by fetching the linked pages. "Not confirmed" means the pages did not say.
Recheck before relying on any of this.

## DeepL API Free (the terms call it "DeepL API Developer")
- **Seen on Gerson's account (2026-12-30, reported):** 1,000,000 characters, monthly. This replaces the
  500,000 figure below. A DeepL help article (seen only as a search summary) says one-time, not monthly.
- **Characters:** 500,000 per month per DeepL's [usage limits page](https://developers.deepl.com/docs/resources/usage-limits),
  seen through web search; a direct read did not find the monthly figure word for word, or the reset rule.
- **Data:** [terms](https://www.deepl.com/pro-license) 3.3.2: the free service "reserves the right to
  perpetually store any Content or Processed Content." The no-training promise on the
  [pricing page](https://www.deepl.com/pro-api) is worded for Pro subscribers only.
- **Not confirmed:** whether signup needs a card; Latin American Spanish (`ES-419`); glossaries
  on the free plan. The [support article](https://support.deepl.com/hc/en-us/articles/360021200939) refused automated reading.

## Gemini API free tier (needed in Phase 6 only)
- **Limits:** text-model free limits are not published; they show inside Google AI Studio
  ([rate limits](https://aistudio.google.com/docs/rate-limits)).
- **Data** ([terms](https://aistudio.google.com/docs/terms), effective 2026-03-23): free-tier content is used to improve
  Google products, and "human reviewers may read, annotate, and process your API input and output."
- **Terms to decide on:** you must be 18+; free access is described as for developers, "not for
  consumer use". Whether a family app fits that is a legal question for Gerson.
- **Not confirmed:** whether a card is needed.

## Cloudflare Workers Free
- Requests 100,000/day; CPU 10 ms per request ([limits](https://developers.cloudflare.com/workers/platform/limits/)).
- KV: 100,000 reads and **1,000 writes per day** ([KV limits](https://developers.cloudflare.com/kv/platform/limits/)).
  Too few for one usage-count write per translated sentence.
- Durable Objects (SQLite) are on the free plan with 100,000 rows written per day
  ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)); used for the usage limiter.

## GitHub Pages
- Site up to 1 GB; 100 GB/month bandwidth (soft); 10 builds/hour, not applied to custom Actions
  workflows ([limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- Not for running an online business. Sites are public even when the repo is private
  ([publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)).
- **Not confirmed here:** whether a free account can use Pages from a private repo (my
  understanding is that it cannot).

## Browser support (real phones decide, in Phase 1)
| Feature | iPhone Safari | Android Chrome |
|---|---|---|
| Speech recognition | Partial, iOS 14.5+ ([caniuse](https://caniuse.com/speech-recognition)) | Partial (same page) |
| Speech synthesis | Supported ([caniuse](https://caniuse.com/speech-synthesis)) | Supported |
| Screen Wake Lock | 16.4+ ([caniuse](https://caniuse.com/wake-lock)); in home-screen apps reported from 18.4 ([WebKit 254545](https://bugs.webkit.org/show_bug.cgi?id=254545)) | Supported |

- **Biggest risk:** a WebKit engineer wrote in 2021 that speech recognition is not available in web
  apps added to the Home Screen ([WebKit 225298](https://bugs.webkit.org/show_bug.cgi?id=225298)). No later fix is recorded
  there. Phase 1 must test both a Safari tab and the home-screen app.
- Recognition may send audio to a server ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)); MDN names no vendor.
- **Not confirmed:** whether Android Chrome's continuous mode stops by itself; current home-screen
  install steps (Phase 7).
