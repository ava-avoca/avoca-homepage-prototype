"""Copy-file helpers for edit mode (serve.py /__copy): structural deletes + writing the JSON back in the files' hand layout
(objects nest with 2-space indents; flat objects and lists of scalars stay on one line, as the copy files are written)."""
import json

def _scalar(x): return not isinstance(x, (dict, list))
def _flat_list(x):  # scalars, or lists of scalars: one line
    return isinstance(x, list) and all(_scalar(y) or (isinstance(y, list) and all(map(_scalar, y))) for y in x)
def _flat_dict(x):  # an object whose values are scalars or flat lists: one line when it sits in a list
    return isinstance(x, dict) and all(_scalar(v) or _flat_list(v) for v in x.values())

def _one(x):
    if isinstance(x, dict): return "{" + ", ".join(f"{json.dumps(k, ensure_ascii=False)}: {_one(v)}" for k, v in x.items()) + "}"
    if isinstance(x, list): return "[" + ", ".join(_one(v) for v in x) + "]"
    return json.dumps(x, ensure_ascii=False)

def dumps(x, ind=0, in_list=False):
    pad, sub = " " * ind, " " * (ind + 2)
    if isinstance(x, dict) and not (in_list and _flat_dict(x)):
        return "{\n" + ",\n".join(f"{sub}{json.dumps(k, ensure_ascii=False)}: {dumps(v, ind + 2)}" for k, v in x.items()) + f"\n{pad}}}"
    if isinstance(x, list) and not _flat_list(x):
        return "[\n" + ",\n".join(f"{sub}{dumps(v, ind + 2, True)}" for v in x) + f"\n{pad}]"
    return _one(x)

def delete(data, old, n=0):
    """Remove the n-th string value equal to `old`, and with it the item it belongs to:
    a field of an object in a list → that whole object (a FAQ, a row, a card); a string in a list → that list
    (e.g. a [label, url] link) from its parent; a field of a plain object → emptied (pages skip empty copy)."""
    hits = []
    def walk(x, trail):
        if isinstance(x, dict):
            for k, v in x.items(): walk(v, trail + [(x, k)])
        elif isinstance(x, list):
            for i, v in enumerate(x): walk(v, trail + [(x, i)])
        elif x == old: hits.append(trail)
    walk(data, [])
    if n >= len(hits): return False
    trail = hits[n]
    parent, key = trail[-1]
    grand = trail[-2] if len(trail) > 1 else None
    if isinstance(parent, dict) and grand and isinstance(grand[0], list):
        grand[0].pop(grand[1])
    elif isinstance(parent, list) and grand:
        g, gk = grand
        if isinstance(g, list): g.pop(gk)
        else: del g[gk]
    else:
        parent[key] = ""
    return True
