/**
 * Every read of one project (REQ-ARC-04, adr-001 D1/D1a): through the CLI wherever it exposes the
 * data, and directly, read-only, from the closed allow-list for what WingFoil 0.2.2 does not —
 * `.wingfoil/memory.yaml`, the element files at the paths `memory search` returns, the directive
 * files at the paths `directives list` returns — and the UI's own `.wingfoil/ui.yaml` (spec-001 §4.5). No path is ever built from a caller's value: an
 * element or a directive is looked up by id in the CLI's list, and only its listed path is read.
 * Nothing here writes. Caching and batching are the caller's: `snapshot/snapshot.ts` (task-010).
 */
import path from 'node:path';
import { neutralise } from '../git/redact.js';
import type { DirectiveEntry, DirectivesList, MemoryMatch, MemoryYaml } from '@wingfoil-ui/contracts';
import type { CliArgs, CliOutput, WingfoilCli } from '../cli/adapter.js';
import type { CliCommandOutputs } from '../cli/commands.js';
import { ARCHIVED_STATES, type ArchivedStatus } from '../presets/wingfoil.js';
import { nodeReadFs, type ReadFs } from './confine.js';
import { readDirective, type DirectiveContent } from './directive.js';
import { readElement, type ElementContent } from './element.js';
import { readMemoryYaml } from './memory-yaml.js';
import { readMarkedUiYaml, type UiYamlEntry } from './ui-yaml.js';

// WingFoil's archived set lives in `presets/` (REQ-ARC-05).
export type { ArchivedStatus } from '../presets/wingfoil.js';

/** Options of {@link ProjectReads}. */
export interface ProjectReadsOptions {
  /** Project root (the realpath of the working directory). */
  root: string;
  /** The project's CLI. */
  cli: WingfoilCli;
  /** Read port of the direct reads (default: the local file system). */
  fs?: ReadFs;
  /** Told what each direct read consumed (bug-034, task-075 D75-3). */
  witness?: ReadWitness;
}

/**
 * What the direct reads consumed, reported to the snapshot that ties a read to its state check
 * (bug-034): each file by its path relative to the project root, with the text read or `undefined`
 * when it could not be read, and the mark of each `ui.yaml` read.
 */
export interface ReadWitness {
  file(path: string, text: string | undefined): void;
  uiYaml(mark: string): void;
}

/** `fs` reporting each file read (and each path that does not resolve) to `witness`. */
export function witnessedFs(fs: ReadFs, root: string, witness: ReadWitness): ReadFs {
  const rel = (file: string): string => path.relative(root, file).split(path.sep).join('/');
  return {
    readFile: (file) =>
      fs.readFile(file).then(
        (text) => {
          witness.file(rel(file), text);
          return text;
        },
        (error: unknown) => {
          witness.file(rel(file), undefined);
          throw error;
        },
      ),
    realpath: (file) =>
      fs.realpath(file).catch((error: unknown) => {
        witness.file(rel(file), undefined);
        throw error;
      }),
    size: (file) => fs.size(file),
  };
}

/** An element: its `memory search` match and its file. */
export interface ElementRead {
  match: MemoryMatch;
  content: ElementContent;
}

/** A directive: its `directives list` entry and its file. */
export interface DirectiveRead {
  entry: DirectiveEntry;
  content: DirectiveContent;
}

/** The reads of one project. */
export class ProjectReads {
  private readonly fs: ReadFs;

  constructor(private readonly options: ProjectReadsOptions) {
    const fs = options.fs ?? nodeReadFs;
    this.fs = options.witness ? witnessedFs(fs, options.root, options.witness) : fs;
  }

  /** `dna show`. */
  dna(signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['dna show']>> {
    return this.options.cli.run('dna show', args(signal));
  }

  /** `paths`. */
  paths(signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['paths']>> {
    return this.options.cli.run('paths', args(signal));
  }

  /** `workflow list`. */
  workflows(signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['workflow list']>> {
    return this.options.cli.run('workflow list', args(signal));
  }

  /** `directives list`. */
  directives(signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['directives list']>> {
    return this.options.cli.run('directives list', args(signal));
  }

  /** `memory search`, without filters: every element that is not archived (spec-001 §3). */
  elements(signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['memory search']>> {
    return this.options.cli.run('memory search', args(signal));
  }

  /** `memory search --status <status>`: the archived elements, called lazily (spec-001 §3). */
  archivedElements(
    status: ArchivedStatus,
    signal?: AbortSignal,
  ): Promise<CliOutput<CliCommandOutputs['memory search']>> {
    return this.options.cli.run('memory search', { ...args(signal), options: { '--status': status } });
  }

  /** `memory history <id>`. */
  history(id: string, signal?: AbortSignal): Promise<CliOutput<CliCommandOutputs['memory history']>> {
    return this.options.cli.run('memory history', { ...args(signal), positionals: [id] });
  }

  /** The type definitions: the direct read of `.wingfoil/memory.yaml` (spec-001 §4.1). */
  memoryTypes(): Promise<MemoryYaml> {
    return readMemoryYaml(this.options.root, this.fs);
  }

  /** The UI's own file, `.wingfoil/ui.yaml`, from the working tree (spec-001 §4.5, task-054). */
  async uiYaml(): Promise<UiYamlEntry> {
    const { entry, mark } = await readMarkedUiYaml(this.options.root);
    this.options.witness?.uiYaml(mark);
    return entry;
  }

  /** The file of a `memory search` match, cross-checked with it (spec-001 §4.2). */
  elementFromMatch(match: MemoryMatch): Promise<ElementContent> {
    return readElement(this.options.root, match, this.fs);
  }

  /**
   * The element `id`: looked up in `memory search`, then in the archived lists; `undefined` when
   * the CLI lists no element with that id.
   */
  async element(id: string, signal?: AbortSignal): Promise<ElementRead | undefined> {
    let match = (await this.elements(signal)).data.matches.find((m) => m.id === id);
    for (const status of ARCHIVED_STATES) {
      match ??= (await this.archivedElements(status, signal)).data.matches.find((m) => m.id === id);
    }
    return match ? { match, content: await this.elementFromMatch(match) } : undefined;
  }

  /** The file of a `directives list` entry (spec-001 §4.3). */
  directiveFromEntry(entry: DirectiveEntry): Promise<DirectiveContent> {
    return readDirective(this.options.root, entry, this.fs);
  }

  /**
   * The directive `id`, looked up in `directives list`; `undefined` when none has that id. When
   * several files declare the id, the CLI lists them all and its warning names the one in force
   * (`directive '<id>' defined in <a>, <b>; using <path>`): that entry is read, else the one
   * WingFoil's precedence selects ({@link directivesInForce}). With `overridden`, the built-in file
   * of the id that a custom one overrides ({@link overriddenBuiltIns}).
   */
  async directive(id: string, signal?: AbortSignal, overridden = false): Promise<DirectiveRead | undefined> {
    const entry = directiveOfId((await this.directives(signal)).data, id, overridden);
    return entry ? { entry, content: await this.directiveFromEntry(entry) } : undefined;
  }
}

/** The folder of a project's own directives, as `directives list` paths name it. */
const CUSTOM_DIRECTIVES = 'directives/custom/';

/** The folder of the directives WingFoil's packs bring. */
const BUILT_IN_DIRECTIVES = 'directives/built-in/';

/** A directive's kind, from its folder, never from `frontmatter.kind` (task-114 D114-1). */
export function directiveKind(entry: Pick<DirectiveEntry, 'path'>): 'built-in' | 'custom' {
  return entry.path.startsWith(BUILT_IN_DIRECTIVES) ? 'built-in' : 'custom';
}

/**
 * The built-in files of `list` that a custom file of the same id overrides, one per id (the
 * smallest path), in the CLI's order: the winner of {@link directivesInForce} is under
 * `directives/custom/` (task-114 D114-2, R-06.6).
 */
export function overriddenBuiltIns(list: DirectivesList<string>): DirectiveEntry[] {
  const overridden = new Set<DirectiveEntry>();
  for (const winner of directivesInForce(list)) {
    if (!winner.path.startsWith(CUSTOM_DIRECTIVES)) continue;
    const builtIn = smallestPath(
      list.entries.filter((e) => e.frontmatter.id === winner.frontmatter.id && directiveKind(e) === 'built-in'),
    );
    if (builtIn) overridden.add(builtIn);
  }
  return list.entries.filter((e) => overridden.has(e));
}

/**
 * The directives in force of `list`, one entry per directive id, in the CLI's order (task-047
 * D47-1, D47-2; bug-025). When several files declare an id (W-23), the CLI lists them all and its
 * warning names the one in force (`directive '<id>' defined in <a>, <b>; using <path>`): that entry
 * is kept; without a warning (cut), WingFoil's own precedence (`compareDirectivePrecedence`): the
 * smallest path, by a plain code-unit comparison, among the entries under `directives/custom/`,
 * else among all — not the first listed, since `directives list` sorts names per folder while it
 * walks (`custom/team/x.md` before `custom/team.md`). The others are dropped and nothing moves
 * (task-047 review rounds 1 nit-1, 2 N1).
 */
export function directivesInForce(list: DirectivesList<string>): DirectiveEntry[] {
  // The warnings are the sanitised text — the adapter sends the `warnings` of `directives list`
  // through `redactLocalPaths` (task-046 review round 2 d1; a backslash written `\\`, bug-017): an
  // entry's path is compared as written there too (review round 4 R4-2). Past 200 warnings the rest
  // are cut: a directive whose warning is cut falls back to WingFoil's precedence. A path may hold
  // spaces: the `using` path runs to the end of the warning.
  const using = new Map<string, string>();
  for (const w of list.warnings) {
    const m = /^directive '(.*)' defined in .*; using (.+)$/.exec(w);
    if (m?.[1] !== undefined && m[2] !== undefined && !using.has(m[1])) using.set(m[1], m[2]);
  }
  const byId = new Map<string, DirectiveEntry[]>();
  for (const e of list.entries) {
    const same = byId.get(e.frontmatter.id);
    if (same) same.push(e);
    else byId.set(e.frontmatter.id, [e]);
  }
  const kept = new Set<DirectiveEntry>();
  for (const [id, candidates] of byId) {
    const inForce = using.get(id);
    const custom = candidates.filter((e) => e.path.startsWith(CUSTOM_DIRECTIVES));
    const entry =
      candidates.find((e) => e.path === inForce || neutralise(e.path) === inForce) ??
      smallestPath(custom.length > 0 ? custom : candidates);
    if (entry) kept.add(entry);
  }
  return list.entries.filter((e) => kept.has(e));
}

/** The entry of `entries` with the smallest path, by code units (WingFoil's `a.path < b.path`). */
function smallestPath(entries: readonly DirectiveEntry[]): DirectiveEntry | undefined {
  return entries.reduce<DirectiveEntry | undefined>(
    (min, e) => (min === undefined || e.path < min.path ? e : min),
    undefined,
  );
}

/** The entry of `list` for the directive `id` — its entry in force ({@link directivesInForce}) — or `undefined`. */
export function directiveInForce(list: DirectivesList, id: string): DirectiveEntry | undefined {
  return directivesInForce(list).find((e) => e.frontmatter.id === id);
}

/** {@link directiveInForce}, or with `overridden` the overridden built-in file of `id`. */
export function directiveOfId(list: DirectivesList, id: string, overridden: boolean): DirectiveEntry | undefined {
  return overridden ? overriddenBuiltIns(list).find((e) => e.frontmatter.id === id) : directiveInForce(list, id);
}

function args(signal: AbortSignal | undefined): CliArgs {
  return signal ? { signal } : {};
}
