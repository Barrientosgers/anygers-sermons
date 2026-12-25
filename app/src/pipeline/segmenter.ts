// Turns the recognizer's settled words into sentence-sized pieces (BUILD_PROMPT B6.2).
// Phones often give no punctuation, so a pause or a maximum length also ends a piece.
export const MIN_CHARS = 25;
export const MAX_CHARS = 220;
export const PAUSE_MS = 2500;

export class Segmenter {
  private buffer = '';
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly emit: (sentence: string) => void) {}

  add(text: string): void {
    this.buffer = `${this.buffer} ${text}`.trim();

    // Whole sentences go out at once; very short ones wait to be merged with the next.
    let from = 0;
    for (const end of this.buffer.matchAll(/[.!?](?=\s|$)/g)) {
      const piece = this.buffer.slice(from, end.index + 1).trim();
      if (piece.length < MIN_CHARS) continue;
      this.emit(piece);
      from = end.index + 1;
    }
    this.buffer = this.buffer.slice(from).trim();

    while (this.buffer.length > MAX_CHARS) {
      const space = this.buffer.lastIndexOf(' ', MAX_CHARS);
      const cut = space > 0 ? space : MAX_CHARS;
      this.emit(this.buffer.slice(0, cut));
      this.buffer = this.buffer.slice(cut).trim();
    }

    clearTimeout(this.timer);
    if (this.buffer) this.timer = setTimeout(() => this.flush(), PAUSE_MS);
  }

  /** Sends whatever is left, at a pause or when listening stops. */
  flush(): void {
    clearTimeout(this.timer);
    const rest = this.buffer;
    this.buffer = '';
    if (rest) this.emit(rest);
  }
}
