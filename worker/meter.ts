// Usage limiter (BUILD_PROMPT B6.9). A Durable Object is a single small server with its own
// SQLite database, so every request is counted in one place. No sermon text reaches it.
import { DurableObject } from 'cloudflare:workers';

export interface Caps {
  dailyChars: number;
  monthlyChars: number;
  requestsPerMinute: number;
}

/** 'cap': the day's or month's characters are used up. 'slow-down': too many requests. */
export type Verdict = 'ok' | 'cap' | 'slow-down';

export class UsageMeter extends DurableObject {
  // Kept in memory only, so no addresses are ever stored.
  private readonly recent = new Map<string, { minute: number; count: number }>();

  constructor(ctx: DurableState, env: unknown) {
    super(ctx, env);
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS usage (period TEXT PRIMARY KEY, chars INTEGER NOT NULL)',
    );
  }

  /** Counts the characters if every limit allows it. No `await` here, so it is atomic. */
  consume(client: string, chars: number, caps: Caps, now = Date.now()): Verdict {
    const minute = Math.floor(now / 60_000);
    const seen = this.recent.get(client);
    const count = seen?.minute === minute ? seen.count + 1 : 1;
    if (count > caps.requestsPerMinute) return 'slow-down';
    this.recent.set(client, { minute, count });

    const { day, month } = this.used(now);
    if (day.chars + chars > caps.dailyChars || month.chars + chars > caps.monthlyChars) {
      return 'cap';
    }
    for (const { period } of [day, month]) {
      this.ctx.storage.sql.exec(
        'INSERT INTO usage (period, chars) VALUES (?, ?) ' +
          'ON CONFLICT (period) DO UPDATE SET chars = chars + excluded.chars',
        period,
        chars,
      );
    }
    return 'ok';
  }

  /** Characters counted today and this month (UTC). */
  used(now = Date.now()) {
    const date = new Date(now).toISOString();
    const read = (period: string) => ({
      period,
      chars:
        this.ctx.storage.sql
          .exec<{ chars: number }>('SELECT chars FROM usage WHERE period = ?', period)
          .toArray()[0]?.chars ?? 0,
    });
    return { day: read(date.slice(0, 10)), month: read(date.slice(0, 7)) };
  }
}
