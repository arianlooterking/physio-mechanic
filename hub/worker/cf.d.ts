/**
 * The few Cloudflare Workers types the desk Worker uses. @cloudflare/workers-types is not installed (no new
 * dependencies), so these are written by hand: only what worker/ touches, with the same shapes as the real ones.
 * This file has no import or export, so everything outside `declare module` is global.
 */

/** Durable Object storage, key-value side (the Desk class is SQLite-backed; values are structured-cloned). */
interface DurableObjectStorage {
  get<T = unknown>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  /** True when the key existed. */
  delete(key: string): Promise<boolean>;
  /** Every key with the prefix, in key order. */
  list<T = unknown>(options?: { prefix?: string }): Promise<Map<string, T>>;
}

interface DurableObjectState {
  readonly storage: DurableObjectStorage;
}

interface DurableObjectId {
  toString(): string;
}

/** A Durable Object binding. `Stub` is the object's RPC face as the Worker sees it (methods answer promises). */
interface DurableObjectNamespace<Stub = unknown> {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): Stub;
}

declare module 'cloudflare:workers' {
  export abstract class DurableObject<Env = unknown> {
    protected ctx: DurableObjectState;
    protected env: Env;
    constructor(ctx: DurableObjectState, env: Env);
  }
}
