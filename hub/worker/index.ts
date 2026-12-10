/**
 * The Worker behind https://pourzebarjad.don-aasd.workers.dev. The site itself is static files (dist/) that
 * Cloudflare serves without running this code: wrangler.jsonc sends only /api/* here (`run_worker_first`).
 * The fallback to ASSETS below is for anything else that reaches the Worker all the same.
 */
import { handle, type Deps } from './api';
import { verifyGoogle, type Secrets } from './auth';
import type { DeskRunner } from './desk-data';

export { Desk } from './desk-object';

export type Env = Secrets & {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DESK: DurableObjectNamespace<DeskRunner>;
};

/** The real outside world: the one desk object, Google, the clock. */
function deps(env: Env): Deps {
  return {
    desk: () => env.DESK.get(env.DESK.idFromName('desk')),
    verifyGoogle: (credential) => verifyGoogle(credential, env.GOOGLE_CLIENT_ID ?? '', Date.now()),
    now: () => Date.now(),
  };
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) return handle(request, env, deps(env));
    return env.ASSETS.fetch(request);
  },
};
