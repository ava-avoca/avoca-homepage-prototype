/* Page-section variants. The masthead A/B/C test is retired: the retro masthead is always the original (A),
 * and it only shows with ?era=retro. Platform (rings) and hero background toggles remain below. */
(() => {
  document.body.dataset.hero = "a"; // layout rules for the retro masthead key on this
  try { localStorage.removeItem("avoca-hero-variant"); } catch (e) {}
  const u = new URL(location.href); if (u.searchParams.has("hero")) { u.searchParams.delete("hero"); history.replaceState(null, "", u); }

  // Platform section: new "Avo at the centre" vs the old rings (?rings=old)
  const PKEY = "avoca-platform";
  // default is Old (the rings); ?rings=new|old overrides, otherwise the last choice in this browser
  const PQ = new URLSearchParams(location.search).get("rings");
  // the "New" (Avo wheel) variant is retired: always the rings. Its section stays in the page, hidden, and ?rings=new still previews it.
  let plat = PQ === "new" ? "new" : "old";
  const pui = document.createElement("div");
  pui.className = "ab-toggle ab-plat"; pui.setAttribute("role", "group"); pui.setAttribute("aria-label", "Platform section");
  pui.innerHTML = '<span class="ab-label">Platform</span><button type="button" data-p="new">New</button><button type="button" data-p="old">Old</button>';
  // toggle retired with the New variant (kept in code, not shown)
  pui.hidden = true; document.body.appendChild(pui);
  function applyPlat(p) {
    plat = p; document.body.dataset.platform = p;
    pui.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === p)));
    try { localStorage.setItem(PKEY, p); } catch (e) {}
    dispatchEvent(new Event("scroll"));
  }
  pui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) applyPlat(b.dataset.p); });
  applyPlat(plat);


  // Background: "video" (moving sky) or "still" (Figma 3841:3636 sky + cardboard + blue overlay as one image)
  const BKEY = "avoca-bg";
  const BQ = new URLSearchParams(location.search).get("bg");
  let bg = BQ === "still" || BQ === "video" ? BQ : (() => { try { return localStorage.getItem(BKEY) || "video"; } catch (e) { return "video"; } })();
  const bui = document.createElement("div");
  bui.className = "ab-toggle ab-bg"; bui.setAttribute("role", "group"); bui.setAttribute("aria-label", "Hero background");
  bui.innerHTML = '<span class="ab-label">Background</span><button type="button" data-b="video">Video</button><button type="button" data-b="still">Still</button>';
  document.body.appendChild(bui);
  function applyBg(b) {
    bg = b; document.body.dataset.bg = b;
    bui.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.b === b)));
    try { localStorage.setItem(BKEY, b); } catch (e) {}
    const v = document.querySelector(".hero .sky video"); if (v) { if (b === "still") v.pause(); else v.play?.().catch(() => {}); }
  }
  bui.addEventListener("click", (e) => { const x = e.target.closest("button"); if (x) applyBg(x.dataset.b); });
  applyBg(bg);

  // Industries: A = carousel (#industries), B = bento grid (#industriesB), G1–G5 = grid-system sliders (#industriesG). ?ind=a|b|g1…g5, else the last choice, else B.
  const IKEY = "avoca-industries";
  const IQ = new URLSearchParams(location.search).get("ind");
  const IOK = ["a", "b", "g1", "g2", "g3", "g4", "g5"];
  let ind = IOK.includes(IQ) ? IQ : (() => { try { const v = localStorage.getItem(IKEY); return IOK.includes(v) ? v : "b"; } catch (e) { return "b"; } })();
  const iui = document.createElement("div");
  iui.className = "ab-toggle ab-ind"; iui.setAttribute("role", "group"); iui.setAttribute("aria-label", "Industries section");
  iui.innerHTML = '<span class="ab-label">Industries</span><button type="button" data-i="a">Carousel</button><button type="button" data-i="b">Bento</button><button type="button" data-i="g1">G1 Index</button><button type="button" data-i="g2">G2 Columns</button><button type="button" data-i="g3">G3 Contact</button><button type="button" data-i="g4">G4 Blueprint</button><button type="button" data-i="g5">G5 Ledger</button>';
  document.body.appendChild(iui);
  function applyInd(i) {
    ind = i; document.body.dataset.ind = i;
    iui.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.i === i)));
    try { localStorage.setItem(IKEY, i); } catch (e) {}
    dispatchEvent(new Event("resize")); dispatchEvent(new Event("indchange"));
  }
  iui.addEventListener("click", (e) => { const x = e.target.closest("button"); if (x) applyInd(x.dataset.i); });
  applyInd(ind);
})();
