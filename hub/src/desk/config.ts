/**
 * The desk's Google sign-in client: a public id, not a secret (Google shows it to every visitor of the sign-in
 * button). The page needs it to draw the button; the Worker checks tokens against its own copy in wrangler.jsonc
 * (`vars.GOOGLE_CLIENT_ID`). tests/desk-api.test.ts keeps the two equal.
 */
export const GOOGLE_CLIENT_ID = '31449414483-dqpos4h44v70eprd8oo7l7j4cmiq4sig.apps.googleusercontent.com';
