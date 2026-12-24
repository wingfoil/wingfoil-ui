/**
 * A read port that holds one file's reads until released (task-117, bug-064): the stand-in of a
 * read that never settles, for the read bound of the snapshot's memo (D117-1 … D117-3).
 */
import { nodeReadFs, type ReadFs } from '../../../server/src/reads/confine.js';

/** The direct reads of the local file system, with the reads of an armed file held. */
export class StallingFs {
  private suffix: string | undefined;
  private once = false;
  private readonly held: (() => void)[] = [];
  /** Reads held so far. */
  hits = 0;
  /** Every file read since the last {@link stall}, in order. */
  private readonly files: string[] = [];

  readonly fs: ReadFs = {
    ...nodeReadFs,
    readFile: async (file) => {
      this.files.push(file);
      if (this.suffix !== undefined && file.endsWith(this.suffix)) {
        if (this.once) this.suffix = undefined;
        this.hits += 1;
        await new Promise<void>((resolve) => this.held.push(resolve));
      }
      return nodeReadFs.readFile(file);
    },
  };

  /** Hold every read of a file whose path ends with `suffix` (only the next one when `once`). */
  stall(suffix: string, options: { once?: boolean } = {}): void {
    this.suffix = suffix;
    this.once = options.once ?? false;
    this.files.length = 0;
  }

  /** The reads of files whose path ends with `suffix` since the last {@link stall}. */
  reads(suffix: string): number {
    return this.files.filter((file) => file.endsWith(suffix)).length;
  }

  /** Stop holding, and let every held read go on to the file. */
  release(): void {
    this.suffix = undefined;
    for (const resolve of this.held.splice(0)) resolve();
  }
}

/** `promise`, or a rejection naming `what` when it has not settled within `ms` (the test's own bound). */
export function within<T>(promise: Promise<T>, ms: number, what: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const bound = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`${what}: not settled within ${ms} ms`)), ms);
  });
  return Promise.race([promise, bound]).finally(() => clearTimeout(timer));
}

/** How `promise` settled within `ms`: its value or its error (the test bound's error when it did not). */
export async function outcome<T>(
  promise: Promise<T>,
  ms: number,
  what: string,
): Promise<{ value: T } | { error: unknown }> {
  try {
    return { value: await within(promise, ms, what) };
  } catch (error) {
    return { error };
  }
}

/** Whether `args` ends with `tail` (a git read's arguments follow the server's `-c` settings, task-046). */
export function endsWith(args: readonly string[], tail: readonly string[]): boolean {
  return args.length >= tail.length && tail.every((a, i) => args[args.length - tail.length + i] === a);
}

/** A capturing logger: the warn entries with their messages. */
export function capturingLogger() {
  const warns: { object: Record<string, unknown>; message: string }[] = [];
  return {
    warns,
    warn: (object: object, message: string) => warns.push({ object: object as Record<string, unknown>, message }),
    error: () => undefined,
  };
}
