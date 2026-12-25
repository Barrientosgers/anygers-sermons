// The few Durable Object types we use, so we need no extra type package.
// https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/
interface SqlCursor<T> {
  toArray(): T[];
}
interface DurableState {
  storage: { sql: { exec<T>(query: string, ...bindings: unknown[]): SqlCursor<T> } };
}
declare module 'cloudflare:workers' {
  export class DurableObject<E = unknown> {
    protected ctx: DurableState;
    protected env: E;
    constructor(ctx: DurableState, env: E);
  }
}
