// Stands in for Cloudflare's built-in module when tests run in Node.
export class DurableObject {
  constructor(
    protected ctx: unknown,
    protected env: unknown,
  ) {}
}
