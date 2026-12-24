# Progress

## Phase 0: setup and verification (done 2026-12-24, awaiting approval)
Done: scaffold, lint/type/test/build tooling, secret scan, license check, CI and manual Pages
workflows, SERVICES.md.
Waiting on Gerson: read SERVICES.md and approve Phase 0.

## Phase 1: real-phone feasibility test (in progress, 2026-12-24)
Built: test page `app/prueba.html`, listening with auto-restart, Spanish voice, wake lock, report
without transcript text. Tested only with a fake recognizer. No real phone has run it.
Phone access: Cloudflare Quick Tunnel (no account). Link closed 2026-12-24 at a break.
**Next step:** run `npm run build`, `npx vite preview --port 4180 --strictPort` and
`cloudflared tunnel --url http://localhost:4180`; then test whether English keeps arriving while
the phone speaks Spanish (headphones on), and collect the copied report for each phone.
So far only "English words appear" is confirmed, device not reported.

## Decisions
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
- Permission from the pastor for live transcription (legal; Gerson to check).
- DeepL may store free-API text permanently: acceptable?
- Gemini free-tier terms (human review, "not for consumer use"): decide before Phase 6.
- Before the first push: use a GitHub noreply email for commits if the personal one should stay private.

## Known bugs
None.

## Not verified
See "Not confirmed" notes in SERVICES.md. Nothing has been tried on a real phone.
