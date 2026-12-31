# Architecture

```mermaid
flowchart LR
  subgraph Phone
    Mic[Speech recognition] --> Seg[Segmenter] --> Fix[Word list and book names]
    Fix --> Queue[Translation queue]
    Queue --> Subs[Subtitles] --> Voice[Spanish voice]
    Subs --> Verses[RV1909 verse cards]
    Subs --> Saved[(Saved sermons)]
  end
  Queue -- English sentence --> Worker[Cloudflare Worker: origin check, usage caps]
  Worker --> DeepL[DeepL API]
```

- The app is static files on GitHub Pages. The only server code is `worker/`, which holds the DeepL
  key, counts characters and never logs text.
- Speech, translation and voice each sit behind a small interface (`SpeechSource`, `Translator`,
  `Voice`), so tests use fakes and a service can be swapped.
- Phone storage: `localStorage` for settings and the word list, IndexedDB for sermons.
