/** The bodies of `GET /files/tree` as the Files page reads them (`contracts/api/file-tree.schema.json`, spec-014 §5). */

/** A file's git status (`unchanged` and `ignored` are not marked). */
export type FileStatus =
  'unchanged' | 'modified' | 'added' | 'deleted' | 'untracked' | 'conflicted' | 'changed' | 'ignored';

/** One entry of a directory level: `name` and `path` are keys, `label` is the display string. */
export interface FileTreeEntry {
  name: string;
  label: string;
  path: string;
  kind: 'file' | 'directory' | 'symlink' | 'other';
  size?: number;
  status?: FileStatus;
  governed?: boolean;
}

/** One directory level. */
export interface FileTreeLevel {
  path: string;
  entries: FileTreeEntry[];
  /** Entries beyond the listing bound, not listed. */
  more?: number;
  /** `unavailable` when git could not say which files differ. */
  git?: string;
}
