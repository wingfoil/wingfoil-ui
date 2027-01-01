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

function scanner(language: Language): RegExp {
  return new RegExp(
    `(?<c>(?:${COMMENT[language]}).*)|(?<s>"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(?<n>\\b\\d[\\d._]*\\b)|(?<w>[A-Za-z_][\\w-]*)`,
    'gy',
  );
}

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
  if (language === 'plain') return [{ text: line }];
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
  let pos = from;
  while (pos < line.length) {
    re.lastIndex = pos;
    const m = re.exec(line);
    if (!m) {
      push(line[pos]!);
      pos += 1;
      continue;
    }
    const text = m[0];
    const g = m.groups!;
    if (g.c !== undefined) push(text, 'hljs-comment');
    else if (g.s !== undefined) {
      const isKey = language === 'json' && /^\s*:/.test(line.slice(pos + text.length));
      push(text, isKey ? 'hljs-attr' : 'hljs-string');
    } else if (g.n !== undefined) push(text, 'hljs-number');
    else if (LITERALS.has(text)) push(text, 'hljs-literal');
    else if (language === 'code' && KEYWORDS.has(text)) push(text, 'hljs-keyword');
    else push(text);
    pos += text.length;
  }
  return out;
}

/** The lines of `content` (a final newline ends the last line, it does not start another). */
export function splitLines(content: string): string[] {
  const lines = content.split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}
