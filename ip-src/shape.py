"""Seed page (data/ip/seed shape, ip-src/SPEC.md) <-> Sanity industryProductPage document."""
import json

def to_doc(industry, product, o, business=None):
    F = o.get("features") or {}
    vs = F.get("vs") or {}
    feats = {k: v for k, v in {
        "title": F.get("title"), "sub": F.get("sub"), "ask": vs.get("ask"), "them": vs.get("them"),
        "rows": [{"_key": f"r{i}", "ask": r[0], "them": r[1], "us": r[3]} for i, r in enumerate(vs.get("rows") or [])] or None,
        "endLabel": (vs.get("end") or {}).get("label"), "endThem": (vs.get("end") or {}).get("them"), "endUs": (vs.get("end") or {}).get("us"),
        "items": [{"_key": f"i{i}", "title": x.get("title"), "text": x.get("text"), **({"steps": x["steps"]} if x.get("steps") else {})}
                  for i, x in enumerate(F.get("items") or [])] or None,
    }.items() if v}
    d = {"_id": f"industryProductPage-{industry}-{product}", "_type": "industryProductPage", "industry": industry, "product": product, "live": True,
         "meta": o["meta"], "heroTitle": o["hero"]["title"], "heroSub": o["hero"]["sub"], "filmLabel": o.get("film_label"),
         "why": [{"_key": f"w{i}", "title": w["title"], "text": w.get("text")} for i, w in enumerate(o["why"])],
         "faq": [{"_key": f"q{i}", "question": f["q"], "answer": f["a"]} for i, f in enumerate(o.get("faq") or [])],
         "close": o.get("close"), "animText": [{"_key": f"a{i}", "from": k, "to": v} for i, (k, v) in enumerate((o.get("anim") or {}).items())]}
    if feats: d["features"] = feats
    if business: d["business"] = business
    if o.get("extra"): d["extra"] = json.dumps(o["extra"], ensure_ascii=False)
    return {k: v for k, v in d.items() if v not in (None, [], "")}

def from_doc(d):
    F = d.get("features") or {}
    o = {"meta": d.get("meta"), "hero": {"title": d.get("heroTitle") or [], "sub": d.get("heroSub")}, "film_label": d.get("filmLabel"),
         "why": [{"title": w.get("title"), "text": w.get("text")} for w in d.get("why") or []],
         "faq": [{"q": f["question"], "a": f["answer"]} for f in d.get("faq") or []], "close": d.get("close"),
         "anim": {s["from"]: s["to"] for s in d.get("animText") or []}}
    if F:
        f = {k: F[k] for k in ("title", "sub") if F.get(k)}
        if F.get("rows"):
            f["vs"] = {"ask": F.get("ask"), "them": F.get("them"), "rows": [[r.get("ask"), r.get("them"), False, r.get("us")] for r in F["rows"]],
                       "end": {k: v for k, v in (("label", F.get("endLabel")), ("them", F.get("endThem")), ("us", F.get("endUs"))) if v}}
            f["vs"] = {k: v for k, v in f["vs"].items() if v}
        if F.get("items"): f["items"] = [{k: x[k] for k in ("title", "text", "steps") if x.get(k)} for x in F["items"]]
        o["features"] = f
    if d.get("extra"):
        try: o["extra"] = json.loads(d["extra"])
        except ValueError: pass
    return {k: v for k, v in o.items() if v not in (None, {}, [])}
