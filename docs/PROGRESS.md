# Progress

## Phase 0: setup and verification (done and approved 2026-12-24)
Done: scaffold, lint/type/test/build tooling, secret scan, license check, CI and manual Pages
workflows, SERVICES.md.

## Phase 1: real-phone feasibility test (in progress, 2026-12-24)
Built: test page `app/prueba.html`, listening with auto-restart, Spanish voice, wake lock, report
without transcript text. Tested only with a fake recognizer. No real phone has run it.
Phone access: Cloudflare Quick Tunnel (no account). Link closed 2026-12-24 at a break.
**Next step:** run `npm run build`, `npx vite preview --port 4180 --strictPort` and
`cloudflared tunnel --url http://localhost:4180`; then test whether English keeps arriving while
the phone speaks Spanish (headphones on), and collect the copied report for each phone.
So far only "English words appear" is confirmed, device not reported.

## Phase 2: translation and subtitles (in progress, 2026-12-25)
Started at Gerson's request before Phase 1 was finished. STILL OPEN from Phase 1: dad's Android,
the longer iPhone test (much fewer updates while the voice spoke), iPhone home-screen app.
Built: segmenter, translation queue, `worker/` `/translate`, `app/envivo.html`. Fakes only; no
real DeepL call yet. Usage limiter built (Durable Object): 100,000 chars/day, 450,000/month, 60 requests/minute per
address; `/usage` shows totals. Not deployed; wrangler config never validated by wrangler.
Needs: Gerson's DeepL and Cloudflare accounts, then scripts/deploy-worker.sh.
Unverified: ES-419 on a free key (next-gen models only); whether iPhone settles results often
enough (test page now counts "settled results").

## Phase 2 result (2026-12-31)
Worker deployed at https://anygers-sermons.anygers-sermons.workers.dev; real DeepL calls work,
ES-419 included. On Gerson's iPhone the Spanish appeared a few seconds after each sentence.
The "Needs accounts / Not deployed / Unverified" lines above are out of date. Gerson then asked to
start Phase 3.

## Phase 3: the voice (built 2026-12-31, waiting for a real-phone test)
"Escuchar" button, voice and speed settings, catch-up rule (more than 2 waiting: join them and
speak 1.15x, more than 4: 1.3x, never above 1.6x; nothing skipped), 'headphones' tip.
Not verified on a phone: whether listening keeps up while the voice talks, and iPhone voice
behaviour. Settings are not saved between visits yet.
Listening with the voice on: nothing missed on Gerson's test iPhone (his report).

## Published (2026-12-31, Gerson approved)
Site: https://barrientosgers.github.io/anygers-sermons/envivo.html (public repo
Barrientosgers/anygers-sermons). Publish a new version with `gh workflow run pages.yml` after a
push. Commits use the GitHub noreply address; history was rewritten once before the first push.
Temporary tunnel closed. Still to do before Phase 3 is done: the parents listen at home.

Easier for the parents (Gerson approved, 2026-12-31; moved up from Phase 7): the site opens on "En
vivo", one big button also starts the voice (on by default), other settings under "Ajustes", choices
saved on the phone. The unused `inicio.ts` and `main.ts` were deleted (Gerson agreed).

## Phase 4: smart matching and verses (started 2026-12-31 at Gerson's request)
Phase 3 still needs the parents' home test. Done: book names, reference detection, fixing misheard
book names before translating (edit distance on a rough sound-alike form, only right before
"chapter N" or "N:N"). Verse cards from RV1909 (source approved, BIBLE_SOURCE.md), shown under the sentence, not read
aloud, at most 8 verses. Known limit: a reference split across two sentences gets no card. Not built: Bible people and church words, glossary editor, underlining corrected words.

## Security check (2026-12-31, asked by Gerson)
Added a Content Security Policy to built pages and pinned GitHub Actions to exact commits. Open:
2 moderate `npm audit` findings in a build tool (minimatch; not shipped to phones); the Worker's
origin check can be faked by non-browser programs (caps limit the harm). `Privacidad` page added (not legally reviewed; must be updated when
Gemini or saved sermons are added).

## Church word list (2026-12-31)
"Ajustes → Palabras de la iglesia": correct word plus optional "what the phone writes"; saved in
localStorage on each phone (spec says IndexedDB; revisit with saved sermons). Fuzzy: sound-alike
edit distance, 1 change from 6 letters, 2 from 9; 20 long Bible names built in. Not done: keeping
names untranslated by DeepL, underlining corrected words, Phase 4 checkpoint.

## Phase 5: My sermons (built 2026-12-31, waiting for a real-phone test)
IndexedDB on the phone; one entry per Empezar-to-Detener, saved sentence by sentence; list, read,
show English, delete one or all, optional auto-delete (default never). Privacy page updated. The two
AI buttons come in Phase 6. Note: Safari may clear a site's storage after 7 days of Safari use
without a visit (not tested).

## Help screen (2026-12-31)
Phase 6 skipped for now (Gerson). Added "Ayuda" (three picture steps and tips). Home-screen install
steps left out: speech recognition may not work there (SERVICES.md).

## Phase 7: polish (started 2026-12-31)
Done: Ayuda, Privacidad, microphone explanation, keep-screen-on tip, verse cards in saved sermons,
bigger back links, README and architecture notes. Not done: home-screen install (speech may not work
there), a full accessibility check, the parents using it without help (the phase's finish line).

## Redesign (2026-12-31)
Gerson chose "Serena" (light) with "Noche" (dark) from a mockup. Start screen with a round button and
bottom menu; a bottom bar while listening; system fonts and inline icons (nothing downloaded).
Waiting for a real-phone check.

## Icon (2026-12-31)
Gerson chose "the book that speaks": `app/public/icon.svg` and `apple-touch-icon.png` (drawn for
this project). It works opened from the Home Screen on Gerson's test iPhone (his report); Android untested.

Ayuda now has home-screen steps for iPhone and Android (2026-12-31). Menu names are from a web
search, not checked on a phone; Android untested.

## Version 1.0.0 (2026-12-31)
Launched at Gerson's request before the Sunday field test (Phase 8), which is still to do. MIT
license added; no payment card was added to any service (his report).

## Decisions
- Pastor approved live transcription (reported by Gerson, 2026-12-30).
- Testing continues on an iPhone; dad's Android is not available for now (2026-12-30).
- Usage limiter uses a Durable Object, not Workers KV (1,000 writes/day is too few) (approved).
- wrangler is run only for deploys (pinned, via npx), never a project dependency: it pulls in an
  LGPL part (approved).
- Restart at once after a healthy session; after failures wait 0.5-4 s and stop after 5 in a row.
- BlueOak-1.0.0 added to the allowed licenses (Gerson, 2026-12-24); extends B2 Legal rule 1.
- Support any phone, not only the family's.
- Name: AnyGer's Sermons (folder `anygers-sermons`), replacing the placeholder "Escucha".
- Translation: DeepL API Free. An on-phone model was considered to avoid sign-ups; Gerson chose
  quality. Accounts are not needed until Phase 2.
- TypeScript 6.0 (typescript-eslint does not yet support 7).
- Vite 7, not 8: Vite 8 pulls in MPL-2.0 packages, outside the allowed licenses.
- License check and pre-commit hook are small local scripts, not extra packages.
- App manifest and service worker are left for Phase 7.

## Open questions
- Phones: parents use Google Chrome; dad has Android; mom's phone not yet known; Gerson's sister has
  an iPhone (for testing). Models and ages still unknown; headphones wired or Bluetooth?
- Speech recognition in Chrome on iPhone is unverified (test in Phase 1, along with Safari).
- Exact name for the MIT license (LICENSE file not created yet).
- DeepL may store free-API text permanently: acceptable?
- Gemini free-tier terms (human review, "not for consumer use"): decide before Phase 6.

## Known bugs
None.

## Not verified
See "Not confirmed" notes in SERVICES.md. Nothing has been tried on a real phone.
