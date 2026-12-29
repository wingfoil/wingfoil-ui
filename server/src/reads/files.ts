/**
 * Files (R8, spec-014, REQ-SEC-06): one directory of the project's working tree with the git status
 * of each entry, and one file's content with its type — every path confined before anything is read
 * (§2: lexically, by `realpath`, then re-resolved after the read), `.git` never listed nor served,
 * the governed folders listed but never read (REQ-ARC-04). Reads only; the git status rows come from
 * the caller (`GitReads.treeStatus`), so this module runs no process.
 */
import path from 'node:path';
import {
  confine,
  normalise,
  relativeTo,
  under,
  WorkingTreeError,
  type DocumentationScope,
  type EntryKind,
  type FilesFs,
} from './working-tree.js';
import { NotRegularFileError } from './confine.js';

/** Largest file the content route reads (1 MiB, spec-014 §4); above it the type is `too-large`. */
export const MAX_FILE_VIEW_BYTES = 1024 * 1024;
/** Largest number of entries of one listing (spec-014 §3). */
export const MAX_TREE_ENTRIES = 5000;
/** The prefix of a file looked at for a NUL byte (spec-014 §4). */
const BINARY_SNIFF_BYTES = 8 * 1024;

/** The git state of an entry (spec-014 §3). */
export type FileStatus =
  'unchanged' | 'modified' | 'added' | 'deleted' | 'untracked' | 'conflicted' | 'changed' | 'ignored';

/** One row of `git status --porcelain=v1 -z`, its path relative to the project folder. */
export interface StatusRow {
  xy: string;
  path: string;
}

/** The status rows under a project-relative directory, or `undefined` when git cannot say. */
export type StatusRows = (dir: string) => Promise<StatusRow[] | undefined>;

/**
 * The rows of a `status --porcelain=v1 -z --no-renames` output: those under `prefix` (the project
 * folder relative to the top level), with it removed.
 */
export function parseTreeStatus(stdout: string, prefix: string): StatusRow[] {
  const rows: StatusRow[] = [];
  for (const record of stdout.split('\0')) {
    if (record.length < 4) continue;
    const file = record.slice(3);
    if (file.startsWith(prefix)) rows.push({ xy: record.slice(0, 2), path: file.slice(prefix.length) });
  }
  return rows;
}

function classify(xy: string): FileStatus | undefined {
  if (xy === '??') return 'untracked';
  if (xy === '!!') return 'ignored';
  if (xy.includes('U') || xy === 'AA' || xy === 'DD') return 'conflicted';
  if (xy.includes('D')) return 'deleted';
  if (xy[0] === 'A') return 'added';
  if (/[MT]/.test(xy)) return 'modified';
  return undefined;
}

const isGit = (segment: string): boolean => segment.toLowerCase() === '.git';
const hidden = (rel: string): boolean => rel.split('/').some(isGit);

/** The state an untracked or ignored folder row passes to everything under `dir`. */
function inherited(rows: StatusRow[], dir: string): FileStatus | undefined {
  for (const row of rows) {
    if (!row.path.endsWith('/') || !`${dir}/`.startsWith(row.path)) continue;
    if (row.xy === '??') return 'untracked';
    if (row.xy === '!!') return 'ignored';
  }
  return undefined;
}

function statusFor(rows: StatusRow[], rel: string, directory: boolean): FileStatus {
  const above = inherited(rows, rel);
  if (above !== undefined) return above;
  if (directory) {
    return rows.some((r) => r.xy !== '!!' && r.path.startsWith(`${rel}/`)) ? 'changed' : 'unchanged';
  }
  const row = rows.find((r) => r.path === rel);
  return (row && classify(row.xy)) || 'unchanged';
}

const governed = (scope: DocumentationScope, rel: string): boolean =>
  [...scope.memory, ...scope.governance].some((dir) => under(rel, dir));

interface Confined {
  /** Normalised project-relative path (`.` for the root). */
  lexical: string;
  /** The confined real path. */
  real: string;
  realRoot: string;
  /** Lies in a governed folder as written or as resolved. */
  governed: boolean;
}

/** §2 steps 1–2: lexical, then resolved; `outside`, `missing` thrown. */
async function confineFiles(root: string, rel: string, scope: DocumentationScope, fs: FilesFs): Promise<Confined> {
  const lexical = rel === '' ? '.' : normalise(rel);
  if (lexical === undefined || hidden(lexical)) throw new WorkingTreeError('outside', rel);
  const realRoot = await fs.realpath(root);
  const real = lexical === '.' ? realRoot : await confine(root, rel, fs);
  const resolved = relativeTo(realRoot, real);
  if (hidden(resolved)) throw new WorkingTreeError('outside', rel);
  return { lexical, real, realRoot, governed: governed(scope, lexical) || governed(scope, resolved) };
}

/** One entry of a listing. */
export interface FileEntry {
  name: string;
  path: string;
  kind: EntryKind;
  size?: number;
  status?: FileStatus;
  governed?: true;
}

/** One directory of the working tree. */
export interface FileListing {
  path: string;
  entries: FileEntry[];
  /** The entries beyond {@link MAX_TREE_ENTRIES}. */
  more: number;
  git?: 'unavailable';
}

const isNotFound = (error: unknown): boolean => (error as NodeJS.ErrnoException | undefined)?.code === 'ENOENT';

const byName = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The directory `rel` of the working tree (spec-014 §3). */
export async function listFiles(
  root: string,
  rel: string,
  scope: DocumentationScope,
  fs: FilesFs,
  statusRows: StatusRows,
): Promise<FileListing> {
  let found: Confined | undefined;
  let lexical: string;
  let missing: Confined | undefined;
  try {
    found = await confineFiles(root, rel, scope, fs);
    lexical = found.lexical;
  } catch (error) {
    if (!(error instanceof WorkingTreeError) || error.kind !== 'missing') throw error;
    // A folder deleted from the disk: confined by its nearest existing ancestor, only on ENOENT.
    lexical = normalise(rel) ?? '.';
    const realRoot = await fs.realpath(root);
    await fs.kind(path.join(realRoot, lexical)).then(
      () => {
        throw error;
      },
      (cause: unknown) => {
        if (!isNotFound(cause)) throw error;
      },
    );
    missing = await confineFiles(
      root,
      path.posix.dirname(lexical) === '.' ? '' : path.posix.dirname(lexical),
      scope,
      fs,
    );
  }
  const base = lexical === '.' ? '' : lexical;
  let disk: { name: string; kind: EntryKind }[] = [];
  if (found) {
    if ((await fs.kind(found.real).catch(() => 'missing')) !== 'directory') throw new WorkingTreeError('missing', rel);
    disk = (await fs.list(found.real)).filter((e) => !isGit(e.name));
  } else if (missing === undefined) {
    throw new WorkingTreeError('missing', rel);
  }
  const rows = await statusRows(base === '' ? '.' : base);
  if (found === undefined && (rows === undefined || !rows.some((r) => r.path.startsWith(`${base}/`)))) {
    throw new WorkingTreeError('missing', rel);
  }
  const above = rows === undefined ? undefined : inherited(rows, base);
  const entries: FileEntry[] = [];
  const present = new Set<string>();
  for (const e of disk) {
    const entryPath = base === '' ? e.name : `${base}/${e.name}`;
    present.add(e.name);
    const status = rows === undefined ? undefined : statusFor(rows, entryPath, e.kind === 'directory');
    // The tree hides what git ignores, unless the folder itself was opened by path inside one.
    if (status === 'ignored' && above === undefined) continue;
    entries.push({
      name: e.name,
      path: entryPath,
      kind: e.kind,
      ...(status === undefined ? {} : { status }),
      ...(governed(scope, entryPath) ? { governed: true as const } : {}),
    });
  }
  // Deleted files, and folders gone from the disk, whose parent is the listed directory.
  for (const row of rows ?? []) {
    if (classify(row.xy) !== 'deleted' || !row.path.startsWith(base === '' ? '' : `${base}/`)) continue;
    const [name = '', ...rest] = row.path.slice(base === '' ? 0 : base.length + 1).split('/');
    if (name === '' || present.has(name) || isGit(name)) continue;
    present.add(name);
    const entryPath = base === '' ? name : `${base}/${name}`;
    entries.push({
      name,
      path: entryPath,
      kind: rest.length > 0 ? 'directory' : 'file',
      status: 'deleted',
      ...(governed(scope, entryPath) ? { governed: true as const } : {}),
    });
  }
  entries.sort((a, b) => Number(b.kind === 'directory') - Number(a.kind === 'directory') || byName(a.name, b.name));
  const shown = entries.slice(0, MAX_TREE_ENTRIES);
  const real = found?.real;
  if (real !== undefined) {
    for (let i = 0; i < shown.length; i += 64) {
      await Promise.all(
        shown.slice(i, i + 64).map(async (e) => {
          if (e.kind !== 'file' || e.status === 'deleted') return;
          const size = await fs.size(path.join(real, e.name)).catch(() => undefined);
          if (size !== undefined) e.size = size;
        }),
      );
    }
  }
  return {
    path: base,
    entries: shown,
    more: entries.length - shown.length,
    ...(rows === undefined ? { git: 'unavailable' as const } : {}),
  };
}

/** The body of the content route (spec-014 §4); `type` and `content` absent for `meta`. */
export interface FileView {
  path: string;
  size: number;
  type?: 'text' | 'binary' | 'too-large';
  content?: string;
  lines?: number;
  status?: FileStatus;
}

function linesOf(text: string): number {
  if (text === '') return 0;
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}

/** The file `rel` of the working tree (spec-014 §2 steps 1–3, §4). */
export async function readFileView(
  root: string,
  rel: string,
  scope: DocumentationScope,
  fs: FilesFs,
  statusRows: StatusRows,
  meta = false,
): Promise<FileView> {
  const c = await confineFiles(root, rel, scope, fs);
  if (c.lexical === '.') throw new WorkingTreeError('outside', rel);
  if (c.governed) throw new WorkingTreeError('not-allowed', rel);
  const kind = await fs.kind(c.real).catch(() => 'missing' as const);
  if (kind === 'other') throw new WorkingTreeError('not-allowed', rel);
  if (kind !== 'file') throw new WorkingTreeError('missing', rel);
  // A hard link may be a file of anywhere else on the disk (REQ-SEC-06).
  if ((await fs.links(c.real).catch(() => 2)) !== 1) throw new WorkingTreeError('not-allowed', rel);
  const size = await fs.size(c.real).catch(() => Promise.reject(new WorkingTreeError('missing', rel)));
  if (meta) return { path: c.lexical, size };
  const dir = path.posix.dirname(c.lexical);
  const rows = await statusRows(dir);
  const status = rows === undefined ? undefined : statusFor(rows, c.lexical, false);
  const head = { path: c.lexical, size, ...(status === undefined ? {} : { status }) };
  if (size > MAX_FILE_VIEW_BYTES) return { ...head, type: 'too-large' };
  let bytes: Buffer;
  try {
    bytes = await fs.readBytes(c.real);
  } catch (error) {
    throw new WorkingTreeError(error instanceof NotRegularFileError ? 'not-allowed' : 'missing', rel);
  }
  // The path resolved again after the read: a parent swapped for a link out drops the bytes.
  const again = await confine(root, rel, fs).catch(() => undefined);
  if (again !== c.real) throw new WorkingTreeError('outside', rel);
  if (bytes.length > MAX_FILE_VIEW_BYTES) return { ...head, size: bytes.length, type: 'too-large' };
  let text: string | undefined;
  if (!bytes.subarray(0, BINARY_SNIFF_BYTES).includes(0)) {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      text = undefined;
    }
  }
  if (text === undefined) return { ...head, size: bytes.length, type: 'binary' };
  return { ...head, size: bytes.length, type: 'text', content: text, lines: linesOf(text) };
}
