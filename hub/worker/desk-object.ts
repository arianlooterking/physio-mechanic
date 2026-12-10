/**
 * The desk's Durable Object: one instance for the whole site (`idFromName('desk')`), holding everything in its own
 * SQLite-backed storage. It has one RPC method, `run`, and keeps no state of its own between calls: DeskData does
 * the work over `ctx.storage`. A Durable Object handles one event at a time and does not let another in while it
 * awaits its storage, so each `run` is a whole read-modify-write that nothing can interleave with.
 */
import { DurableObject } from 'cloudflare:workers';
import { DeskData, dispatch, type AnswerOf, type DeskCall, type DeskOp, type DeskRunner, type Result } from './desk-data';
import type { Env } from './index';

export class Desk extends DurableObject<Env> implements DeskRunner {
  run<O extends DeskOp>(call: DeskCall<O>): Promise<Result<AnswerOf<O>>> {
    return dispatch(new DeskData(this.ctx.storage), call);
  }
}
