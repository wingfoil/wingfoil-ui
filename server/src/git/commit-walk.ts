/**
 * The git tree of spec-015 §3–§6 (task-140): the ref listing, the walk of commits with its lanes, and
 * one commit's record and files. Raw texts only — the route escapes what it sends. No caller value
 * reaches a command line but a sha of git's own listing or a validated hex sha.
 */
import { GitReadError, type GitReads } from './git.js';
import type { MemoryLog } from './memory-log.js';

/** The most commits one walk lists. */
export const MAX_WALK = 5000;
/** The most refs the listing keeps. */
export const MAX_REFS = 2000;
/** The most files one commit lists. */
export const MAX_FILES = 1000;
/** The most bytes of a commit message. */
export const MAX_MESSAGE_BYTES = 64 * 1024;

const SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const AUTHOR = /^.+ <[^<>]*>$/;
const REF_NAME = /^refs\/(heads|remotes)\/.+$/;
const REMOTE_HEAD = /^refs\/remotes\/[^/]+\/HEAD$/;

/** Whether `text` is a commit sha (40 or 64 lowercase hex digits). */
export const isSha = (text: string): boolean => SHA.test(text);

export interface RefEntry {
  /** The full name, a key. */
  name: string;
  kind: 'branch' | 'remote';
  sha: string;
}

export interface RefListing {
  /** `unborn`: HEAD does not resolve. `unavailable`: the degraded listing of §4.1. */
  state: 'listed' | 'unavailable' | 'unborn';
  head: { sha: string; ref?: string } | null;
  refs: RefEntry[];
  refsMore: boolean;
}

const lines = (text: string): string[] => {
  const all = text.split('\n');
  if (all.at(-1) === '') all.pop();
  return all;
};

/** The listing from the two outputs, or `undefined` when they do not pair (§4.1). */
function pair(namesOut: string, shasOut: string): RefListing | undefined {
  const names = lines(namesOut);
  const shas = lines(shasOut);
  if (names.length === 0 || names.length !== shas.length) return undefined;
  if (!shas.every((s) => SHA.test(s))) return undefined;
  if (names[0] !== 'HEAD' && !REF_NAME.test(names[0] ?? '')) return undefined;
  const refs: RefEntry[] = [];
  for (let i = 1; i < names.length; i += 1) {
    const name = names[i] as string;
    const m = REF_NAME.exec(name);
    if (!m) return undefined;
    if (REMOTE_HEAD.test(name)) continue;
    refs.push({ name, kind: m[1] === 'heads' ? 'branch' : 'remote', sha: shas[i] as string });
  }
  const head = { sha: shas[0] as string, ...(names[0] !== 'HEAD' ? { ref: names[0] as string } : {}) };
  return { state: 'listed', head, refs: refs.slice(0, MAX_REFS), refsMore: refs.length > MAX_REFS };
}

/** The ref listing of §4.1: paired, re-checked, retried once, then degraded or unborn. */
export async function listRefs(git: GitReads): Promise<RefListing> {
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const names = await git.refNames();
      const shas = await git.refShas();
      if ((await git.refNames()) !== names) continue;
      const paired = pair(names, shas);
      if (paired) return paired;
    }
  } catch (error) {
    if (!(error instanceof GitReadError)) throw error;
  }
  try {
    const sha = (await git.headSha()).trim();
    if (SHA.test(sha)) return { state: 'unavailable', head: { sha }, refs: [], refsMore: false };
  } catch (error) {
    if (!(error instanceof GitReadError)) throw error;
  }
  return { state: 'unborn', head: null, refs: [], refsMore: false };
}

export interface WalkCommit {
  sha: string;
  parents: string[];
  timestamp: string;
  author: string;
  subject: string;
}

const validParents = (text: string): boolean => text === '' || text.split(' ').every((p) => SHA.test(p));
const splitParents = (text: string): string[] => (text === '' ? [] : text.split(' '));

/** The records of a walk's output (§4.2): a damaged record is skipped and counted, the reader resynchronises. */
export function parseWalk(out: string): { commits: WalkCommit[]; skipped: number } {
  const tokens = out.split('\0');
  const commits: WalkCommit[] = [];
  let skipped = 0;
  let garbage = false;
  let i = 0;
  while (i < tokens.length) {
    const sha = (tokens[i] as string).replace(/^\n/, '');
    const parents = tokens[i + 1];
    if (!SHA.test(sha) || parents === undefined || !validParents(parents)) {
      if ((tokens[i] as string).trim() !== '' && !garbage) skipped += 1;
      if ((tokens[i] as string).trim() !== '') garbage = true;
      i += 1;
      continue;
    }
    garbage = false;
    const [, , timestamp, author, subject] = tokens.slice(i, i + 5) as [string, string, string?, string?, string?];
    if (subject === undefined || i + 4 >= tokens.length) {
      skipped += 1;
      break;
    }
    if (!DATE.test(timestamp ?? '') || !AUTHOR.test(author ?? '')) {
      skipped += 1;
    } else {
      commits.push({
        sha,
        parents: splitParents(parents),
        timestamp: timestamp as string,
        author: author as string,
        subject,
      });
    }
    i += 5;
  }
  return { commits, skipped };
}

export interface ParentLine {
  sha: string;
  lane: number;
  inWalk: boolean;
}

export interface LaneRow extends WalkCommit {
  lane: number;
  parentLines: ParentLine[];
}

/** The lanes of §4.3 over the whole walk, in the walk's order. */
export function assignLanes(
  commits: readonly WalkCommit[],
  headSha: string | undefined,
): { rows: LaneRow[]; width: number } {
  const inWalk = new Set(commits.map((c) => c.sha));
  const active: (string | null)[] = headSha !== undefined && inWalk.has(headSha) ? [headSha] : [];
  const slotFor = (sha: string): number => {
    const waiting = active.indexOf(sha);
    if (waiting >= 0) return waiting;
    const free = active.indexOf(null);
    if (free >= 0) return free;
    active.push(null);
    return active.length - 1;
  };
  const rows: LaneRow[] = [];
  for (const c of commits) {
    let lane = active.indexOf(c.sha);
    if (lane < 0) lane = slotFor(c.sha);
    for (let j = lane + 1; j < active.length; j += 1) if (active[j] === c.sha) active[j] = null;
    active[lane] = null;
    const parentLines: ParentLine[] = [];
    c.parents.forEach((p, index) => {
      let slot: number;
      if (index === 0) {
        slot = lane;
        active[lane] = p;
      } else {
        slot = slotFor(p);
        active[slot] = p;
      }
      parentLines.push({ sha: p, lane: slot, inWalk: inWalk.has(p) });
    });
    rows.push({ ...c, lane, parentLines });
  }
  return { rows, width: active.length };
}

export interface Walk {
  rows: LaneRow[];
  width: number;
  skipped: number;
  truncated: boolean;
}

const cache = new WeakMap<object, { key: string; walk: Walk }>();

/**
 * The walk and its lanes for `listing` and `branch` (an entry of the listing, or `undefined` for every
 * ref), cached per owner: the last (listing, branch) key only (§6).
 */
export async function walkOf(
  owner: object,
  git: GitReads,
  listing: RefListing,
  branch: RefEntry | undefined,
): Promise<Walk> {
  if (listing.head === null) return { rows: [], width: 0, skipped: 0, truncated: false };
  const starts = branch ? [branch.sha] : [...new Set([listing.head.sha, ...listing.refs.map((r) => r.sha)])];
  const key = JSON.stringify([listing.head, listing.refs, listing.state, branch?.name ?? null]);
  const hit = cache.get(owner);
  if (hit?.key === key) return hit.walk;
  const { commits, skipped } = parseWalk(await git.walk(starts));
  const { rows, width } = assignLanes(commits, listing.head.sha);
  const truncated = commits.length >= MAX_WALK && rows.some((r) => r.parentLines.some((p) => !p.inWalk));
  const walk = { rows, width, skipped, truncated };
  cache.set(owner, { key, walk });
  return walk;
}

export interface MemoryMark {
  type: string;
  id: string;
  operation: string;
  from: string | null;
  to: string | null;
}

/** The Memory events of the parse by commit sha (§3). */
export function marksOf(log: MemoryLog): Map<string, MemoryMark[]> {
  const marks = new Map<string, MemoryMark[]>();
  for (const e of log.events) {
    const list = marks.get(e.sha) ?? [];
    list.push({ type: e.type, id: e.id, operation: e.operation, from: e.from, to: e.to });
    marks.set(e.sha, list);
  }
  return marks;
}

export interface CommitFile {
  path: string;
  status: 'added' | 'modified' | 'deleted' | 'type-changed' | 'other';
}

export interface CommitRecord {
  sha: string;
  parents: string[];
  timestamp: string;
  author: string;
  committedAt: string;
  committer: string;
  message: string;
  messageTruncated: boolean;
}

/** One commit's record (§5), or `undefined` when git does not name exactly `sha` a commit. */
export async function readCommit(git: GitReads, sha: string): Promise<CommitRecord | undefined> {
  let out: string;
  try {
    out = await git.commitRecord(sha);
  } catch (error) {
    if (error instanceof GitReadError) return undefined;
    throw error;
  }
  const t = out.split('\0');
  const [found, parents, timestamp, author, committedAt, committer, message] = t;
  if (t.length < 7 || found !== sha || parents === undefined || !validParents(parents)) return undefined;
  if (!DATE.test(timestamp ?? '') || !DATE.test(committedAt ?? '')) return undefined;
  if (!AUTHOR.test(author ?? '') || !AUTHOR.test(committer ?? '')) return undefined;
  const full = (message ?? '').replace(/\n+$/, '');
  const bytes = Buffer.from(full, 'utf8');
  const truncated = bytes.length > MAX_MESSAGE_BYTES;
  return {
    sha,
    parents: splitParents(parents),
    timestamp: timestamp as string,
    author: author as string,
    committedAt: committedAt as string,
    committer: committer as string,
    message: truncated
      ? bytes
          .subarray(0, MAX_MESSAGE_BYTES)
          .toString('utf8')
          .replace(/\uFFFD+$/, '')
      : full,
    messageTruncated: truncated,
  };
}

const STATUS: Record<string, CommitFile['status']> = {
  A: 'added',
  M: 'modified',
  D: 'deleted',
  T: 'type-changed',
};

/** The files of a commit against its first parent, capped; `more` is `null` when the count is unknown (§5). */
export async function readCommitFiles(
  git: GitReads,
  sha: string,
  firstParent: string | undefined,
): Promise<{ more: number | null; files: CommitFile[] }> {
  let out: string;
  try {
    out = await git.commitFiles(sha, firstParent);
  } catch (error) {
    if (error instanceof GitReadError) return { more: null, files: [] };
    throw error;
  }
  const t = out.split('\0');
  if (t.at(-1) === '') t.pop();
  const files: CommitFile[] = [];
  let total = 0;
  for (let i = 0; i + 1 < t.length; i += 2) {
    total += 1;
    if (files.length < MAX_FILES) {
      files.push({ path: t[i + 1] as string, status: STATUS[(t[i] as string).charAt(0)] ?? 'other' });
    }
  }
  return { files, more: total - files.length };
}
