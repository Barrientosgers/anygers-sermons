# Launch checklist (BUILD_PROMPT B2), 2026-12-31

`[x]` checked, with the evidence. `[ ]` not met or not confirmed.

## Free
- [x] Runs on free plans: GitHub Pages, Cloudflare Workers Free, DeepL free API (SERVICES.md).
- [ ] No card or billing linked to any service: **not confirmed** for DeepL or Cloudflare.
- [x] Caps under the limit: 100,000 a day and 450,000 a month; DeepL shows 1,000,000 monthly
      (Gerson's report).
- [x] No endless retries: `queue.ts` (tests in `pipeline.test.ts`).
- [x] Gemini is not used.

## Accuracy
- [x] Translation label on the live, saved and privacy screens (`labels.test.ts`).
- [x] Verses come only from the bundled RV1909, identical to the source file when converted.
- [x] Browser support tried on a real phone: one iPhone (FIELD_TESTS.md).
- [ ] Android, a church service, and use by the parents: **not tested**.

## Legal
- [x] Permissive licenses only; nothing third-party ships in the app's code (`npm run licenses`).
- [x] Bible text is public domain per its source (BIBLE_SOURCE.md). Not a legal review.
- [x] Pastor approved live transcription (Gerson's report).
- [x] No audio stored, no sharing feature; text stays on the phone and can be deleted.
- [x] Privacy page in Spanish. Not a legal review.
- [x] No secrets in the repository (gitleaks in the pre-commit hook and CI).
- [x] No church branding; the demo uses made-up sentences.
- [x] Name: a web search found no other "AnyGer's Sermons" app (2026-12-31). The USPTO database and
      the app stores were **not** searched directly.
- [x] No claimed affiliation (README).
- [ ] MIT `LICENSE` file: waiting for the exact name.

## Known open items
- 2 moderate `npm audit` findings in a build tool (not shipped to phones).
- Not built: summary and reflection buttons, underlining corrected words, offline shell, usage view.
