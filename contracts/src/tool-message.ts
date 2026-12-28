/**
 * The text of a tool (git, the WingFoil CLI) the API sends verbatim, after the one sanitiser
 * `redactLocalPaths` (task-127): a branded string only that function produces, so the compiler
 * refuses a raw `string` in a field that carries tool text. A type only — no runtime code. It is
 * assignable to `string`: a reader is unchanged.
 */
declare const safe: unique symbol;

export type SafeToolMessage = string & { readonly [safe]: true };
