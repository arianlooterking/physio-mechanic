/**
 * The private desk: what the browser and the Worker (hub/worker/) say to each other.
 * One file so both sides agree; the Worker imports it too, so keep it free of browser or Astro code.
 *
 * Who is who: "her" is Dr. Pourzebarjad, signed in with Google; "ai" is Claude, which reads her requests
 * through /api/agent/* with a bearer token and answers on the same request.
 */
import type { Lang } from '../i18n/langs';

/** Where a request stands. The open ones are the first four. */
export const STATUSES = ['sent', 'seen', 'working', 'question', 'done', 'withdrawn'] as const;
export type Status = (typeof STATUSES)[number];
export const OPEN_STATUSES: readonly Status[] = ['sent', 'seen', 'working', 'question'];
export const isOpen = (s: Status) => OPEN_STATUSES.includes(s);

export type Author = 'her' | 'ai';

export type Message = { by: Author; at: number; text: string };

/** A request from her: the first message is the request itself; the rest is the conversation about it. */
export type DeskRequest = {
  id: string;
  created: number;
  /** Time of the last message or status change. */
  updated: number;
  status: Status;
  /** The language she wrote in (the desk page's language when she sent it). */
  lang: Lang;
  /** A page of this site the request is about, e.g. { path: '/fa/tests/lachman-test/', title: 'تست لاکمن' }. */
  about?: { path: string; title: string };
  /** A note on the desk the request refers to. */
  noteId?: string;
  messages: Message[];
  /** When she last opened the request; a message by "ai" after this is unread. */
  readAt: number;
};

export type Note = {
  id: string;
  created: number;
  updated: number;
  title: string;
  body: string;
  pinned: boolean;
};

/** A note in the list: the body is cut to an excerpt. */
export type NoteSummary = Omit<Note, 'body'> & { excerpt: string };

/** An exercise program kept on the desk; `code` is the builder's #p= code (src/clinic/program.ts). */
export type SavedProgram = {
  id: string;
  saved: number;
  title: string;
  code: string;
  /** Number of exercises, for the list. */
  count: number;
  /** Language of the handout. */
  lang: Lang;
};

/** The person signed in. */
export type Me = { email: string; name: string; picture?: string };

/** Everything the desk page needs on opening, in one answer (GET /api/desk/state). */
export type DeskState = {
  me: Me;
  /** Newest activity first. */
  requests: DeskRequest[];
  /** Pinned first, then most recently changed. */
  notes: NoteSummary[];
  /** Most recently saved first. */
  programs: SavedProgram[];
};

/** Error codes in `{ error }` answers. */
export type ErrorCode =
  | 'bad-request'
  | 'signed-out'
  | 'google-refused'
  | 'not-allowed'
  | 'not-configured'
  | 'not-found'
  | 'conflict'
  | 'full'
  | 'forbidden'
  /** The server failed in a way it did not expect (for example while a new version is being deployed): try again. */
  | 'unavailable';

export const LIMITS = {
  /** One message of a request, in characters. */
  text: 4000,
  title: 200,
  noteBody: 100_000,
  excerpt: 160,
  aboutPath: 300,
  programCode: 6000,
  programItems: 30,
  /** How many of each the desk keeps. */
  requests: 2000,
  messagesPerRequest: 200,
  notes: 2000,
  programs: 300,
} as const;

/** Cookie that only tells pages "she has signed in on this browser" (not proof of anything; the API checks the real one). */
export const HINT_COOKIE = 'desk';
