#!/usr/bin/env python3
"""Stop-check of seeding a line (`release-conventions` › seed-releases): the release elements of
rl-v1 against the sequencer.

Checks, for every docs/04_memory/planning/v1/minor-*.md (the patch releases, patch-*.md, have
their own checks, below):
- every required field of `release` in .wingfoil/memory.yaml is set (`kind` included);
- `pillar` and `wingfoil_min` match the release heading of 07_sequencer.md;
- `features` = the features the sequencer introduces in that release, and every MVP feature of
  06_features.md is in exactly one release;
- `requirements` points to the existing by-release partition of the same version;
- `release-line` = v1, status one of the `release` states of memory.yaml (`draft` at seeding; it
  advances through the packs' verbs — `sprint` › `plan-release`, `release-submit`,
  `release-publishing`).

Patch releases (patch-vX.Y.Z.md, task-093; dl-021 *Actions*): a patch is not in the sequencer and
is checked on its own:
- the required fields of `release` are set as for a minor, `kind` is `patch`, `release-line` = v1;
- `version` is `vX.Y.Z`, the file is `patch-vX.Y.Z.md`, and `patch-of` names an existing
  `minor-vX.Y` of the same line in status `released` (a patch corrects a shipped minor);
- `features` is a flow list, empty (`[]`) except on the patches dl-021 Decision 2 names
  (`PATCH_WITH_FEATURES`, task-116), whose features are not counted in the "exactly one release"
  rule: a feature a patch lists that no minor lists (R6, R7, R8, S6 in v0.3.3, task-132) is covered
  by the patch for the MVP coverage; a missing
  field, `null`, a block list or any other form fails (the same flow-list rule, ids bare or in a
  pair of double quotes, applies to the minors);
- `wingfoil_min` is the patched minor's;
- `requirements` points to the existing by-release partition of the patch's version
  (`by-release/vX.Y.Z.json`, written by build_backlog.py; items only where the story map tags a
  story `[MVP · vX.Y.Z]`).
The sequencer comparisons (pillar, features, MVP coverage) concern the minors only.
check_tasks.py and check_backlog.py rank a patch right after its minor (v0.3 < v0.3.1 < v0.4).

Required fields and their exemptions (task-051):
- a field listed under `template.frontmatter.exempt` of the `release` type in memory.yaml
  is not required of the releases it names, in memory.yaml's BLOCK form — `exempt:` on its own
  line, then one `<field>: [ <release id>, … ]` line per field, indented under it; a flow map
  (`exempt: { … }`) is not read, so its fields stay required (fails closed) — the list is read from
  memory.yaml, never copied here (today `sprint` for minor-v0.1 and minor-v0.2,
  released before the Sprints);
- a release in `draft` may have no `sprint`: no Sprint selects it yet, and WingFoil checks the
  required fields at `memory submit` (`release-conventions` › Seeding a line: "`sprint` before its
  submit"); every other required field is required of a draft too, and a release past `draft` with
  no `sprint` and not exempt fails.

Usage: python3 docs/03_backlog/X_tools/check_releases.py [--root <repository folder>]
`--root` (default: the repository holding this script) runs the checks on another tree (the test
`test/governance/check-releases.test.ts`). Exit status 0 when every check passes.
"""
import argparse, pathlib, re, sys, collections

# release states of .wingfoil/memory.yaml (draft at seeding; advanced by the packs' verbs)
RELEASE_STATES = ("draft", "planning", "in-development", "releasing", "released")
# the patches that carry features (dl-021 Decision 2)
PATCH_WITH_FEATURES = ("v0.3.2", "v0.3.3", "v0.4.1")

parser = argparse.ArgumentParser(description="Check the release elements of rl-v1 against the sequencer.")
parser.add_argument("--root", type=pathlib.Path, default=pathlib.Path(__file__).resolve().parents[3],
                    help="the repository folder (default: the one holding this script)")
ROOT = parser.parse_args().root.resolve()
VISION = ROOT / "docs" / "01_vision"
seq = (VISION / "07_sequencer.md").read_text()
ft = (VISION / "06_features.md").read_text()
schema = (ROOT / ".wingfoil" / "memory.yaml").read_text()
errors = []

# the `release` type's block: from `  release:` to the next type (two-space indent) or the end
release_type = re.search(r"^  release:\n(.*?)(?=^  [\w-]+:[ \t]*\n|\Z)", schema, re.S | re.M).group(1)
required = re.search(r"required: \[([^\]]*)\]", release_type).group(1)
required = [x.strip() for x in required.split(",")]
# exempt: { <field>: [ <release id>, … ] } — the lines indented under `exempt:`
exempt = {}
block = re.search(r"^([ \t]+)exempt:[ \t]*\n((?:\1[ \t]+.*\n?)*)", release_type, re.M)
for field, ids in re.findall(r"^[ \t]+([\w-]+):[ \t]*\[([^\]]*)\]", block.group(2) if block else "", re.M):
    exempt[field] = {x.strip() for x in ids.split(",") if x.strip()}
mvp = re.findall(r"^\| ([A-Z]\d+) \|", ft.split("## Later")[0], re.M)

expected = {}
for v, area, floor, blk in re.findall(
        r"### (v[\d.]+) — .*?area \*\*([A-Z])\*\* · WingFoil (?:≥ )?([\d.]+)\n(.*?)(?=\n### |\n---)", seq, re.S):
    row = next((l for l in blk.splitlines() if l.startswith("| ") and not l.startswith(("| Features", "| Scope", "|--"))), "")
    feats = re.findall(r"\b([A-Z]\d+) ", row.split("|")[1]) if v != "v1.0" else []
    if v == "v0.4":  # "upgrades on 0.3: T2 …" are capability upgrades, not new features
        feats = re.findall(r"\b([A-Z]\d+) ", row.split("|")[1].split("upgrades")[0])
    expected[v] = dict(pillar=area, wingfoil_min=floor, features=feats)

def fm(text):
    out = {}
    for line in text.split("---")[1].splitlines():
        m = re.match(r"^([\w-]+):\s*(.*?)\s*(?:#.*)?$", line)
        if m:
            val = m.group(2)
            # `features` keeps its raw syntax for feature_list's strict guard; any other value loses
            # only a balanced pair of double quotes (an unmatched quote stays and fails comparisons)
            if m.group(1) != "features" and len(val) >= 2 and val[0] == val[-1] == '"':
                val = val[1:-1]
            out[m.group(1)] = val
    return out

def feature_list(name, f):
    """The ids of `features`, read only from the flow-list form `[A1, "B2"]` (`[]` for none); a missing
    field, `null`, an empty value (a block list) or any other form is an error (fails closed)."""
    raw = f.get("features")
    item = r'(?:[A-Z]\d+|"[A-Z]\d+")'
    if raw is None or not re.fullmatch(rf"\[\s*(?:{item}\s*(?:,\s*{item}\s*)*)?\]", raw):
        errors.append(f"{name}: features {raw!r} is missing or not a flow list ([] or [A1, B2])")
        return []
    return re.findall(r"[A-Z]\d+", raw)

seen = collections.Counter()
files = sorted((ROOT / "docs/04_memory/planning/v1").glob("minor-*.md"))
for p in files:
    f = fm(p.read_text())
    v = f.get("version")
    for k in required:
        if k == "features":
            continue  # an empty list is legitimate for v1.0 (no new features)
        if p.stem in exempt.get(k, ()):
            continue  # exempt in memory.yaml
        if k == "sprint" and f.get("status") == "draft":
            continue  # a draft no Sprint selects yet
        if not f.get(k):
            errors.append(f"{p.name}: required field {k} empty")
    if v not in expected:
        errors.append(f"{p.name}: version {v} not in the sequencer"); continue
    e = expected[v]
    feats = feature_list(p.name, f)
    seen.update(feats)
    if f.get("pillar") != e["pillar"]: errors.append(f"{p.name}: pillar {f.get('pillar')} != {e['pillar']}")
    if f.get("wingfoil_min") != e["wingfoil_min"]: errors.append(f"{p.name}: wingfoil_min {f.get('wingfoil_min')} != {e['wingfoil_min']}")
    if sorted(feats) != sorted(e["features"]): errors.append(f"{p.name}: features {feats} != {e['features']}")
    req = f.get("requirements", "")
    if req != f"docs/03_backlog/04_backlog/by-release/{v}.json" or not (ROOT / req).is_file():
        errors.append(f"{p.name}: requirements {req!r} is not the {v} partition")
    if f.get("kind") != "minor" or f.get("release-line") != "v1" or f.get("status") not in RELEASE_STATES:
        errors.append(f"{p.name}: kind/release-line/status = {f.get('kind')}/{f.get('release-line')}/{f.get('status')}")

minors = {p.stem: fm(p.read_text()) for p in files}
patches = sorted((ROOT / "docs/04_memory/planning/v1").glob("patch-*.md"))
patch_feats = {}  # version -> features of a patch that carries some (PATCH_WITH_FEATURES)
for p in patches:
    f = fm(p.read_text())
    v = f.get("version", "")
    for k in required:
        if k == "features" or p.stem in exempt.get(k, ()):
            continue
        if k == "sprint" and f.get("status") == "draft":
            continue
        if not f.get(k):
            errors.append(f"{p.name}: required field {k} empty")
    if not re.fullmatch(r"v\d+\.\d+\.\d+", v) or p.stem != f"patch-{v}":
        errors.append(f"{p.name}: version {v!r} is not the vX.Y.Z of the file name")
    base = minors.get(f.get("patch-of", ""))
    if base is None:
        errors.append(f"{p.name}: patch-of {f.get('patch-of')!r} is not a minor release of the line")
    else:
        if v.rsplit(".", 1)[0] != base.get("version"):
            errors.append(f"{p.name}: version {v} is not a patch of {base.get('version')}")
        if base.get("status") != "released":
            errors.append(f"{p.name}: patch-of {f.get('patch-of')} is {base.get('status')}, not released")
        if f.get("wingfoil_min") != base.get("wingfoil_min"):
            errors.append(f"{p.name}: wingfoil_min {f.get('wingfoil_min')} != {base.get('wingfoil_min')} of {f.get('patch-of')}")
    if feature_list(p.name, f) and v not in PATCH_WITH_FEATURES:
        errors.append(f"{p.name}: a patch carries no feature, features {f.get('features')}")
    elif v in PATCH_WITH_FEATURES:
        patch_feats[v] = feature_list(p.name, f)
    req = f.get("requirements", "")
    if req != f"docs/03_backlog/04_backlog/by-release/{v}.json" or not (ROOT / req).is_file():
        errors.append(f"{p.name}: requirements {req!r} is not the {v} partition")
    if f.get("kind") != "patch" or f.get("release-line") != "v1" or f.get("status") not in RELEASE_STATES:
        errors.append(f"{p.name}: kind/release-line/status = {f.get('kind')}/{f.get('release-line')}/{f.get('status')}")

if sorted(expected) != sorted(fm(p.read_text()).get("version") for p in files):
    errors.append(f"releases {[p.name for p in files]} != sequencer {sorted(expected)}")
# a feature of a patch that no minor lists (R6, R7, R8, S6 in v0.3.3, dl-021 Decision 5) is covered by it
patch_only = {x for fs in patch_feats.values() for x in fs} - set(seen)
errors += [f"feature {x} in {n} releases" for x, n in seen.items() if n > 1]
errors += [f"MVP feature {x} in no release" for x in mvp if x not in seen and x not in patch_only]
errors += [f"feature {x} not an MVP feature" for x in seen if x not in mvp]

print(f"releases: {len(files)} minor + {len(patches)} patch · features: {sum(seen.values())} / {len(mvp)} MVP")
for e in errors:
    print("FAIL", e)
print("OK" if not errors else f"{len(errors)} failure(s)")
sys.exit(1 if errors else 0)
