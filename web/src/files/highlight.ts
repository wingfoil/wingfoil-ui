/**
 * Syntax highlighting of the Files viewer (task-137): a small line-based tokenizer in the repository,
 * not a dependency. It returns tokens `{ cls, text }` that the viewer renders as React text in
 * `hljs-*` classes: the file's text is never parsed as markup, so a payload cannot run (CSP, REQ-SEC).
 * A token that spans lines (a block comment, a multi-line string) is not followed: each line stands alone.
 */

/** A piece of a line: `cls` is an `hljs-*` class name, absent for plain text. */
export interface Token {
  cls?: string;
  text: string;
}

export type Language = 'yaml' | 'json' | 'code' | 'plain';

const CODE_EXTENSIONS = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'css',
  'py',
  'sh',
  'bash',
  'toml',
  'ini',
  'html',
  'xml',
  'feature',
]);

/** The language of a repository path, by its extension. */
export function languageOf(path: string): Language {
  const ext = /\.([A-Za-z0-9]+)$/.exec(path)?.[1]?.toLowerCase() ?? '';
  if (ext === 'yaml' || ext === 'yml') return 'yaml';
  if (ext === 'json') return 'json';
  return CODE_EXTENSIONS.has(ext) ? 'code' : 'plain';
}

const KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'class',
  'interface',
  'type',
  'new',
  'async',
  'await',
  'def',
  'in',
  'of',
  'try',
  'catch',
  'throw',
  'switch',
  'case',
  'default',
  'do',
  'fi',
  'then',
  'esac',
  'Feature',
  'Scenario',
  'Given',
  'When',
  'Then',
  'And',
]);
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'None', 'True', 'False', 'yes', 'no']);

const COMMENT: Record<Language, string> = { yaml: '#', json: '(?!)', code: '//|#|/\\*', plain: '(?!)' };

/**
 * One sticky scanner per language. A string is a quote, its body and the same quote: a quote that is
 * never closed does not match and is plain text (the scan goes on after it). The failure of a kind of
 * quote is remembered per line (`tokenizeLine`): when no closing quote follows one opening quote, none
 * follows any later one of that kind (the scan state after a quote is the same), so each kind fails
 * at most once per line and a line of opening quotes costs a bounded number of passes.
 */
function scanner(language: Language): RegExp {
  return new RegExp(
    `(?<c>(?:${COMMENT[language]})[^]*)|(?<s>"(?:[^"\\\\]|\\\\[^])*"|'(?:[^'\\\\]|\\\\[^])*')|(?<n>\\b\\d[\\d._]*\\b)|(?<w>[A-Za-z_][\\w-]*)`,
    'gy',
  );
}

/** A JSON string is a key when a colon follows it (sticky, so no slice of the rest of the line). */
const JSON_COLON = /\s*:/y;

/** Lines longer than this are shown as plain text: the work of the tokenizer per line is bounded. */
export const MAX_HIGHLIGHT_LINE = 10_000;

const SCANNERS: Record<Language, RegExp> = {
  yaml: scanner('yaml'),
  json: scanner('json'),
  code: scanner('code'),
  plain: scanner('plain'),
};

/** A YAML key at the start of a line, before its colon. */
const YAML_KEY = /^(\s*(?:-\s+)*)("[^"]*"|'[^']*'|[^\s:#'"-][^:#]*?)(?=:(?:\s|$))/;

/** The tokens of one line (plain text is joined, so that the concatenation is the line). */
export function highlightLine(line: string, language: Language): Token[] {
  if (language === 'plain' || line.length > MAX_HIGHLIGHT_LINE) return [{ text: line }];
  return tokenizeLine(line, language).tokens;
}

/**
 * The tokenizer without the length bound, with its work counted (the growth tests read `steps`): one
 * per scanner entry plus the characters a match consumed, plus the rest of the line for a quote that
 * is not closed (its failed scan, at most once per kind of quote).
 */
export function tokenizeLine(line: string, language: Language): { tokens: Token[]; steps: number } {
  let steps = 0;
  const out: Token[] = [];
  const push = (text: string, cls?: string) => {
    if (text === '') return;
    const last = out[out.length - 1];
    if (last && last.cls === cls) last.text += text;
    else out.push(cls ? { cls, text } : { text });
  };
  let from = 0;
  if (language === 'yaml') {
    const key = YAML_KEY.exec(line);
    if (key) {
      push(key[1]!);
      push(key[2]!, 'hljs-attr');
      from = key[0].length;
    }
  }
  const re = SCANNERS[language];
  const unclosed = new Set<string>();
  let pos = from;
  while (pos < line.length) {
    const ch = line[pos]!;
    const isQuote = ch === '"' || ch === "'";
    if (isQuote && unclosed.has(ch)) {
      steps += 1;
      push(ch);
      pos += 1;
      continue;
    }
    re.lastIndex = pos;
    const m = re.exec(line);
    if (!m) {
      // On a quote character only an opening quote without its closing one fails to match.
      steps += isQuote ? line.length - pos : 1;
      if (isQuote) unclosed.add(ch);
      push(ch);
      pos += 1;
      continue;
    }
    const text = m[0];
    steps += 1 + text.length;
    const g = m.groups!;
    if (g.c !== undefined) push(text, 'hljs-comment');
    else if (g.s !== undefined) {
      JSON_COLON.lastIndex = pos + text.length;
      const isKey = language === 'json' && JSON_COLON.test(line);
      push(text, isKey ? 'hljs-attr' : 'hljs-string');
    } else if (g.n !== undefined) push(text, 'hljs-number');
    else if (LITERALS.has(text)) push(text, 'hljs-literal');
    else if (language === 'code' && KEYWORDS.has(text)) push(text, 'hljs-keyword');
    else push(text);
    pos += text.length;
  }
  return { tokens: out, steps };
}

/** The lines of `content` (a final newline ends the last line, it does not start another). */
export function splitLines(content: string): string[] {
  const lines = content.split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}
