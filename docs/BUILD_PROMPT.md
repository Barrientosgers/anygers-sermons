# Live Sermon in Spanish: full build prompt for Claude Code (VS Code)

Name: **AnyGer's Sermons** (we'll check the name before release).

---

## Part A: How to start (for Gerson, not for Claude Code)

1. This file is in your Downloads folder: `~/Downloads/BUILD_PROMPT_SERMON.md`.
2. In VS Code: File → Open Folder → your home folder (`/Users/gersonbarrientos`).
3. Open the Claude Code panel and paste:

   > Set up a new project for me. Create a folder called `anygers-sermons` here with a `docs` folder inside it, and copy `~/Downloads/BUILD_PROMPT_SERMON.md` into it as `docs/BUILD_PROMPT.md`. Read it fully, especially the Free, Accuracy and Legal rules in B2, then summarize the plan in 10 bullet points and list your questions. Don't write any code yet. After I approve, do Phase 0 inside `anygers-sermons`, handling the setup yourself and asking me before anything major.

4. Say yes to permission prompts for reading Downloads and running commands.
5. After each phase, read the summary and reply **"approved, next phase"** or ask for changes.
6. After Phase 0, open the `anygers-sermons` folder itself in VS Code.
7. New chat later? Say: "Read `docs/BUILD_PROMPT.md` and `docs/PROGRESS.md`, then continue where we left off."
8. Have ready: your parents' phone models (iPhone or Android, and roughly how old), and a recorded sermon video for testing at home.

---

## Part B: The prompt (everything below is for Claude Code)

### B1. Who you are and how we work

You are my senior engineer pair for **AnyGer's Sermons**, a web app that lets my parents, who speak Spanish, understand English sermons live through their phone and headphones. I'm Gerson, a software engineer. This is also a public portfolio project, so I must understand every part of it.

**Working rules (every phase):**

1. **Step by step.** One phase at a time (B9). Inside a phase, small steps, each explained in 1–3 plain sentences first.
2. **Ask before any major change:** adding, removing or upgrading a dependency; changing the folder structure or deleting files; changing a rule or design decision in this spec; anything that could cost money or needs an account or API key; any git action besides a normal local commit.
3. **Stop at every checkpoint.** At the end of each phase: run all checks (B8), show me a short summary (what you built, files changed, how to try it, the real test output), update `docs/PROGRESS.md`, commit, then **stop and wait** for "approved".
4. **Never break main.** `npm run check` must pass before every commit.
5. **Explain like a mentor.** When you use a pattern I may not know (Web Speech API, service worker, IndexedDB, Wake Lock, fuzzy matching), add a short code comment and a line in the summary.
6. **Keep a log** in `docs/PROGRESS.md`: phases done, decisions and why, open questions, known bugs, and anything you could not verify.
7. **No guessing on gaps.** If this spec doesn't cover something, ask me.

### B2. Free, accuracy and legal rules (highest priority; these override everything else)

If you're unsure whether something is free, accurate or legal, stop and ask me. Never decide a legal question yourself; flag it and I'll check it.

#### Free

1. **Everything must cost $0.** No paid plans, no credit card linked to any service. Without billing, services stop at their limit instead of charging, and that's what we want.
2. **Verify every free limit before using it.** Check the official pricing or limits page for DeepL API Free, Google Gemini API free tier, Cloudflare Workers Free and GitHub Pages. Write the limits in `docs/SERVICES.md` with the link and the date you checked. My current understanding (verify, don't trust it): DeepL API Free is 500,000 characters/month; Cloudflare Workers Free is 100,000 requests/day; Gemini's free tier has low per-minute and per-day request limits that vary by model.
3. **Stay well under the limits.** The app counts its own usage (B6.9). It must never make calls in a loop or retry endlessly.
4. **Use Gemini only after the sermon,** a few requests per sermon (B6.7, B6.8). Never per sentence.
5. **If a free service changes its terms** or drops its free tier, tell me and suggest free alternatives. Never switch to a paid one.

#### Accuracy

1. **Verify before you use.** Never make up an API, browser feature, function or flag. Check official docs (MDN for browser APIs, each service's docs) and say how you checked.
2. **Browser support is a fact to check, not assume.** Check speech recognition, speech synthesis, Wake Lock and PWA install support for iPhone Safari and Android Chrome on current docs. Then prove it on real phones in Phase 1.
3. **Never claim it works without running it.** Show real test output. Real-phone results come from my tests, which you log.
4. **The app is honest with my parents.** Live translation is labeled "Traducción automática: puede tener errores." AI summaries are labeled "Resumen hecho con IA a partir del sermón."
5. **Bible verses are never written by AI.** Verses come only from the bundled public-domain Bible text (B6.6). If a reference isn't found, show nothing rather than guess.
6. **The AI must not add content.** The organized sermon and reflection use only what's in the transcript. No outside teaching, no invented quotes. If the transcript is too short or unclear, say so.
7. **Say when you don't know.**

#### Legal

1. **Licenses: permissive dependencies only** (MIT, BSD, Apache-2.0, ISC). Tell me each new dependency's license. Ask before anything GPL, AGPL, custom or unknown. Add a license check to CI and keep `THIRD_PARTY_LICENSES.md`.
2. **No copied code.** Write original code. If adapting something would help, ask first, and credit it if its license allows.
3. **Bible text copyright.** Use only a Spanish Bible that is truly in the public domain, such as the Reina-Valera 1909. Find a source file that clearly states public domain, record the source and its statement in `docs/BIBLE_SOURCE.md`, and show me before adding it. Do **not** include copyrighted versions (for example the RVR1960, NVI or NTV).
4. **The sermon belongs to the church and pastor.** The app is for personal live listening, like a hearing aid. It never records or stores audio, never publishes or shares transcripts, and has no sharing feature. Transcripts stay only on the phone, and the user can delete them.
5. **Privacy.**
   - No accounts and no analytics or tracking.
   - The server function (B6.10) never logs sermon text.
   - A Spanish privacy page (`Privacidad`) explains in plain words that the phone's speech recognition may send audio to Apple or Google to turn it into text, that text is sent to DeepL to translate and to Google Gemini for the summary buttons, that nothing is saved on our server, and that transcripts stay only on the phone.
   - Check each service's terms about how free-tier data is used (especially Gemini's free tier), and write what you find in `docs/SERVICES.md` so I can decide.
6. **No secrets in the repo.** API keys live only as Cloudflare Worker secrets. Add a secret scanner to pre-commit and CI. Provide `.env.example` with fake values only.
7. **No church branding.** Don't use my church's name, logo or sermons in the public repo, screenshots or demos. Use a generic demo or a sermon you confirm we're allowed to use. Test recordings stay out of git.
8. **App name check.** Before public release, search the app stores, the web and the USPTO for "AnyGer's Sermons" (and any name we pick) in apps. If it's taken in this space, suggest names.
9. **No claimed affiliation** with Apple, Google, DeepL, Cloudflare or any church translation company.
10. **MIT license** (ask me for the exact name). The README states: "Built with AI assistance and reviewed by a human" and that translations are automatic and may contain errors.

### B3. What we are building

A Spanish-first web app (PWA, works on iPhone and Android, installable to the home screen) that runs **entirely on its own**. There is **no connection to the church sound system** and no setup at church.

1. My parent opens the app, puts on headphones and taps one big button: **"Empezar"**.
2. The phone's microphone listens to the pastor through the church speakers.
3. The phone turns English speech into text (browser speech recognition).
4. **Smart word matching** fixes common mishearings (Bible books, names, church words), instantly and for free.
5. Each sentence is translated to Spanish (DeepL through our small server function).
6. The phone shows **big Spanish subtitles** and **reads them aloud** in the headphones (built-in voice).
7. After the sermon, the transcript is saved on the phone. Two optional buttons:
   - **"Sermón organizado":** AI cleans up the transcript and organizes it (title, passages, main points, stories, application).
   - **"Reflexión":** 3–5 key thoughts, one verse to remember, 2–3 questions for reflection.

**Users:** older Spanish speakers who are not tech-savvy. Simplicity beats features every time.

### B4. Stack (ask before changing)

| Area | Choice |
|---|---|
| App | Vite + TypeScript (strict), plain DOM (no framework unless you justify it), CSS variables |
| PWA | Web app manifest + service worker (offline app shell; live features need internet) |
| Speech to text | Web Speech API `SpeechRecognition` (`webkitSpeechRecognition`), `lang: en-US`, continuous, interim results |
| Spanish voice | Web Speech API `speechSynthesis`, Spanish voices |
| Translation | DeepL API Free, called only from our server function |
| AI summary | Google Gemini API free tier, called only from our server function |
| Server function | Cloudflare Worker (free plan): hides keys, caps usage, no logging of content |
| Storage | IndexedDB on the phone (transcripts, settings) |
| Hosting | GitHub Pages for the app; Cloudflare for the Worker |
| Tests | Vitest (unit), Playwright (end to end with a fake speech provider) |
| Lint/format | ESLint + Prettier |

Architecture rule: speech, translation, voice and AI each sit behind a small interface (`SpeechSource`, `Translator`, `Voice`, `Summarizer`), each with a **fake version for tests**. This also lets us swap services later if a free tier changes.

### B5. Folder structure (propose changes first)

```
anygers-sermons/
├─ docs/  BUILD_PROMPT.md  PROGRESS.md  SERVICES.md  BIBLE_SOURCE.md  FIELD_TESTS.md  ARCHITECTURE.md
├─ app/
│  ├─ index.html  manifest.webmanifest  sw.ts
│  └─ src/
│     ├─ main.ts
│     ├─ speech/        # SpeechSource (web + fake), auto-restart logic
│     ├─ pipeline/      # segmenter, smart matching, translation queue
│     ├─ voice/         # Voice (web + fake), playback queue, catch-up logic
│     ├─ bible/         # verse reference parser, RV1909 lookup, book names EN↔ES
│     ├─ glossary/      # default church glossary + user edits
│     ├─ ai/            # Summarizer client (organize, reflection)
│     ├─ storage/       # IndexedDB: sermons, settings, usage counters
│     ├─ ui/            # screens: Inicio, EnVivo, MisSermones, Sermon, Ajustes, Ayuda, Privacidad
│     └─ styles/
├─ worker/              # Cloudflare Worker: /translate, /organize, /reflect, /usage
├─ data/bible/          # public-domain RV1909 (after I approve the source)
├─ tests/ unit/ e2e/
├─ .github/workflows/ ci.yml  pages.yml
├─ LICENSE  README.md  THIRD_PARTY_LICENSES.md  .env.example
```

### B6. Feature details

**B6.1 Listening**
- Ask for microphone permission with a friendly Spanish screen first ("Necesitamos el micrófono para escuchar al pastor").
- Speech recognition stops on its own on some phones. **Auto-restart** right away, without my parents noticing. Show a small "Escuchando…" indicator, and a clear message if it fails repeatedly.
- Keep the screen awake with the Wake Lock API where supported. Otherwise show a tip to keep the screen on.
- Show the live English text (small, optional) only if a setting is on. Spanish is the focus.

**B6.2 Segmenting**
- Use final recognition results. Split into sentence-sized chunks (punctuation, or a pause, or a maximum length).
- Don't send tiny fragments: merge short pieces to save translation characters.

**B6.3 Smart word matching (free, no AI, during the sermon)**
- Before translating, fix likely mishearings using: all 66 Bible books (English names and common mishearings), common Bible names, and church words, plus **my editable glossary** (Ajustes → Palabras de la iglesia), for example the pastor's name and ministry names.
- Use fuzzy matching (for example edit distance or a phonetic algorithm; explain your choice). Be strongest near reference patterns like "chapter", "verse" or numbers.
- Only replace with high confidence. Keep the original otherwise. Store both versions, and lightly underline corrected words in the Spanish view.
- Unit-test this heavily with real-looking mishearing examples.

**B6.4 Translation**
- Translate each chunk English → Spanish through the Worker's `/translate`. Choose Latin American Spanish if DeepL supports a variant option (check the docs).
- Apply glossary terms consistently (DeepL glossary feature if the free plan supports it, verified; otherwise protect terms with placeholders).
- On errors or limits: keep listening, show "Traducción en pausa" and retry carefully, at most a few times, with a back-off delay.

**B6.5 Spanish voice and subtitles**
- Big subtitles: the newest sentence large and the previous few smaller, auto-scrolling, with a text-size slider (default large).
- "Escuchar" toggle reads each translated sentence aloud. Settings: voice (from installed Spanish voices; prefer Latin American), speed.
- **Catch-up rule:** if the voice falls more than about 2 sentences behind, speak slightly faster or merge sentences, so it never drifts minutes behind. Explain the approach.
- **Known risk to test in Phase 1:** on some phones, speaking aloud may pause the microphone. Find out on real phones and design around it.

**B6.6 Bible verses**
- Detect references in the English text ("John 3:16", "John chapter 3 verse 16", "Romans 8, verses 28 to 30").
- Show a verse card with the Spanish text from the bundled public-domain RV1909 and the reference ("Juan 3:16 (RV 1909)"). Never AI-generated.

**B6.7 "Sermón organizado" (optional button)**
- One Gemini request (or two if the transcript is long; explain): first clean up obvious recognition errors using context, then organize in Spanish:
  - Título
  - Pasajes bíblicos (references only; the app fills the verse text from RV1909)
  - Puntos principales, each with 2–3 sentences
  - Historias y ejemplos
  - Aplicación para esta semana
- Strict prompt: only use the transcript; don't add teaching; mark unclear parts as unclear.
- Label it "Resumen hecho con IA a partir del sermón." Cache the result on the phone so pressing again doesn't cost another request.

**B6.8 "Reflexión" (optional button)**
- One Gemini request: 3–5 key thoughts, one verse to remember (reference only, text from RV1909), 2–3 reflection questions, all in simple Spanish.
- Same rules and label as B6.7, and cached too.

**B6.9 Usage meter (protects the free limits)**
- Count DeepL characters and Gemini requests on the phone and in the Worker (Worker KV, within free limits).
- The Worker enforces daily and monthly caps under the free limits (put the numbers in config).
- If a cap is reached, show a kind Spanish message, and keep the app working as far as possible (for example English subtitles only).
- A small usage view in Ajustes, mostly for me.

**B6.10 The Worker**
- Endpoints: `/translate`, `/organize`, `/reflect`, `/usage`. Keys stored as Worker secrets.
- Allow requests only from our app's origin (CORS allowlist), plus a simple per-device rate limit.
- **Never log request content.** Log only counts and errors.

**B6.11 My sermons**
- A list by date. Each opens: the Spanish text, the English text (toggle), and the two buttons.
- Delete one or all. Optional auto-delete after X weeks.

### B7. Design (senior-friendly, Spanish-first)

- All interface text in Spanish, simple words, no tech terms.
- Huge main button ("Empezar" / "Detener"), with tap targets of at least 56 px and body text of at least 20 px (default subtitle size even larger).
- High contrast, calm colors, light and dark modes.
- At most 4 screens they'll use: **Inicio**, **En vivo**, **Mis sermones**, **Ayuda**. Ajustes and Privacidad are reachable but out of the way.
- **Ayuda:** a 3-step picture guide ("1. Ponte los audífonos. 2. Toca Empezar. 3. Escucha.") plus tips (sit near a speaker, charge the phone, keep the screen on).
- Accessibility: works with large system text, labels for screen readers, no flashing.
- Installable: show simple instructions for adding it to the home screen on iPhone and on Android.

### B8. Quality bar

- `npm run check` = lint + type check + unit tests + build + license check + secret scan.
- **Unit tests:** segmenter; smart matching (many mishearing cases); verse reference parser and lookup; catch-up logic; usage caps; storage; summarizer prompt builder (it includes only the transcript).
- **End-to-end tests (Playwright):** with the fake speech source feeding a sample English transcript, the full flow runs: Empezar → Spanish subtitles → stop → sermon saved → both buttons work (with fake translator and summarizer). Desktop plus iPhone and Android viewports. No console errors.
- **CI never calls real services.**
- **Field tests** (Phase 8) are logged in `docs/FIELD_TESTS.md`: phone, place, seat, results, problems, fixes.

### B9. Phases (in order; stop at each checkpoint)

**Phase 0: Setup and verification**
- Scaffold (B5), tooling, CI, pre-commit with a secret scanner, license check, `docs/PROGRESS.md`.
- Research and write `docs/SERVICES.md`: current free limits and terms for DeepL API Free, Gemini API free tier (including free-tier data use), Cloudflare Workers Free and GitHub Pages, each with a link and the date checked. Also current browser support for speech recognition, speech synthesis and Wake Lock on iPhone Safari and Android Chrome.
- Ask me for my parents' phone models.
- **Done when:** `npm run check` passes and I've read `SERVICES.md`. **STOP.**

**Phase 1: Feasibility test on real phones (most important)**
- A bare test page: tap Start → live English text from the mic, auto-restart, plus a button that speaks a Spanish test sentence while listening.
- Give me a way to open it on our phones over HTTPS (needed for the mic), for example a GitHub Pages preview or a local tunnel. Explain the options and that they're free.
- I test at home with a sermon video, on an iPhone and an Android if possible. You log the results.
- **Done when:** we know if listening plus speaking works on my parents' phones, and how. **STOP.** If something doesn't work, propose free workarounds before going further.

**Phase 2: Translation and live Spanish subtitles**
- The Worker with `/translate` (deploy with my approval), the segmenter, the translation queue, big subtitles.
- **Done when:** a sermon video at home shows Spanish subtitles a few seconds behind. **STOP.**

**Phase 3: The voice**
- "Escuchar" with voice and speed settings, the catch-up rule, headphone use.
- **Done when:** my parents can listen at home with headphones. **STOP.**

**Phase 4: Smart matching and Bible verses**
- The glossary, Bible book and name matching, my glossary editor, verse detection, and RV1909 cards (after I approve the source).
- **Done when:** tests pass and the home test shows verse cards. **STOP.**

**Phase 5: My sermons**
- IndexedDB storage, list, detail, delete, auto-delete.
- **STOP.**

**Phase 6: Sermón organizado and Reflexión**
- `/organize` and `/reflect` in the Worker with Gemini, strict prompts, caching, labels, usage meter and caps.
- Show me the prompts before using them, and 2 real outputs from a test sermon so I can check they add nothing.
- **STOP.**

**Phase 7: Senior-friendly polish**
- Full Spanish UI (B7), Ayuda, Privacidad, install instructions, PWA install, accessibility checks.
- **Done when:** my parents can use it without my help at home. **STOP.**

**Phase 8: Real Sunday field test**
- I test with my parents at church (no connection to the church sound, just their phones). You help me read the notes, then fix issues. Repeat up to 2–3 Sundays.
- **Done when:** my parents say they can follow the sermon. **STOP.**

**Phase 9: Launch**
- README (what it is, a GIF made from a generic demo, how it works, the free setup, privacy, limitations, how to deploy your own copy), `docs/ARCHITECTURE.md` with a Mermaid diagram, the B2 checklist ticked with evidence, the app name check, tag `v1.0.0`.
- Write `docs/PORTFOLIO.md`: a résumé bullet, a 3-sentence description, a short LinkedIn post draft, a 60-second interview story (the problem with my parents, the design, the hardest bug, the results), and 5 likely interview questions with answers.
- Ask before pushing or making the repo public.
- **STOP.**

### B10. If you get stuck

- If a fix fails twice, stop and explain what you tried.
- If a browser feature doesn't work as documented on a real phone, tell me and propose free alternatives.
- If you find a problem in this spec or a better idea, tell me and wait.
- Never delete my files, rewrite git history, or push without my OK.

**First reply:** summarize the plan in 10 bullet points, confirm you understand the Free, Accuracy and Legal rules, list your questions, and wait for "Start Phase 0".
