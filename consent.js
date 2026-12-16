/* Consent + tracking (Dec 14): a straight port of the live site (avoca-next main: OsanoHeadScripts.tsx, ConsentProvider.tsx,
 * TrackingScripts.tsx, lib/consent/osano.ts, lib/consent/googleConsentMode.ts, lib/tracking/metaClickId.ts). Same Osano CMP,
 * same Consent Mode defaults, same IDs, same consent categories gating the same scripts:
 *   always:      Osano stub + osano.js, Google Consent Mode defaults (all denied but security), GTM container
 *   ESSENTIAL:   Chili Piper concierge (Osano classifies it Essential), deployed on the phased-demo master inbound router (Dec 15, RevOps)
 *   ANALYTICS:   GA4, HubSpot, Contentsquare, ZoomInfo
 *   MARKETING:   Google Ads config + PageView conversion, Meta Pixel, LinkedIn Insight, Apollo, Unify, Claydar, UTM first-touch
 * The head part (stub, defaults, GTM) is inlined first in <head> by liveurls.py; this file is the ConsentProvider part.
 * Tracking IDs load only on www.avoca.ai (or with ?tracking=1), so prototype traffic never reaches GA, Ads, HubSpot or Meta. */
(() => {
  if (window.__avocaConsent) return; window.__avocaConsent = true;
  const TRACK = window.AVOCA_TRACK;

  // ---- lib/tracking/metaClickId.ts: stamp a landing-URL fbclid into a first-party cookie (MetaClickIdCapture, unconditional)
  (() => {
    const COOKIE_NAME = "avoca_fbc", MAX_AGE_SECONDS = 60 * 60 * 24 * 90;
    const readCookie = (name) => { const m = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`)); return m ? decodeURIComponent(m.slice(name.length + 1)) : ""; };
    const fbclid = new URLSearchParams(location.search).get("fbclid"); if (!fbclid) return;
    if (readCookie(COOKIE_NAME).endsWith(`.${fbclid}`)) return;
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(`fb.1.${Date.now()}.${fbclid}`)}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
  })();

  // ---- script helpers (next/script afterInteractive = appended once, after the page is up)
  const added = new Set();
  const src = (id, url, attrs = {}) => { if (added.has(id)) return; added.add(id); const s = document.createElement("script"); s.id = id; s.src = url; s.async = true; Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v)); document.body.appendChild(s); return s; };
  const inline = (id, code) => { if (added.has(id)) return; added.add(id); const s = document.createElement("script"); s.id = id; s.text = code; document.body.appendChild(s); };

  // ---- TrackingScripts.tsx
  const GA_ID = "G-12X38RWB2X", GADS_ID = "AW-17043574612", HS_PORTAL = "47270154", META_PIXEL_ID = "1102729895355387", LINKEDIN_PID = "9044604";
  const UNIFY_TAG_ID = "LmhvitM7KKc7fuRhWPqEWi", UNIFY_API_KEY = "wk_ab6ntvzq_ATDffeixpf5EhVTBxDqu1rR1FRYYE5pg";
  function analyticsScripts() {
    src("gtag-ga4", `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
    inline("ga4", `window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${GA_ID}');`);
    src("hs-script-loader", `//js.hs-scripts.com/${HS_PORTAL}.js`);
    src("contentsquare", "https://t.contentsquare.net/uxa/3fdbc9f19752b.js");
    inline("zoominfo", `window[(function(_a8F,_jC){var _uQIgi='';for(var _lv2tqL=0;_lv2tqL<_a8F.length;_lv2tqL++){var _CGp9=_a8F[_lv2tqL].charCodeAt();_jC>9;_CGp9!=_lv2tqL;_CGp9-=_jC;_CGp9+=61;_uQIgi==_uQIgi;_CGp9%=94;_CGp9+=33;_uQIgi+=String.fromCharCode(_CGp9)}return _uQIgi})(atob('KHV8QD04MzFCdzNH'), 44)] = 'c9c511da521746459360';
        var zi = document.createElement('script');
        (zi.type = 'text/javascript'),
        (zi.async = true),
        (zi.src = (function(_3X2,_dr){var _reqsE='';for(var _OGa1rb=0;_OGa1rb<_3X2.length;_OGa1rb++){var _PwaI=_3X2[_OGa1rb].charCodeAt();_PwaI-=_dr;_PwaI+=61;_PwaI%=94;_PwaI+=33;_dr>3;_reqsE==_reqsE;_PwaI!=_OGa1rb;_reqsE+=String.fromCharCode(_PwaI)}return _reqsE})(atob('bnp6dnlANTVweTQibzN5aXhvdnp5NGl1czUibzN6Z200cHk='), 6)),
        document.readyState === 'complete'?document.body.appendChild(zi):
        window.addEventListener('load', function(){ document.body.appendChild(zi) });`);
  }
  function marketingScripts() {
    inline("gads-config", `window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('config', '${GADS_ID}');`);
    inline("gads-pageview", `window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('event', 'conversion', {
          'send_to': '${GADS_ID}/8AcvCMO00MAaENSegb8_',
          'value': 20.0,
          'currency': 'USD'
        });`);
    inline("meta-pixel", `!function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${META_PIXEL_ID}');
        fbq('track', 'PageView');`);
    inline("linkedin-insight", `_linkedin_partner_id = "${LINKEDIN_PID}";
        window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
        window._linkedin_data_partner_ids.push(_linkedin_partner_id);
        (function(l) {
          if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
          window.lintrk.q=[]}
          var s = document.getElementsByTagName("script")[0];
          var b = document.createElement("script");
          b.type = "text/javascript";b.async = true;
          b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
          s.parentNode.insertBefore(b, s);
        })(window.lintrk);`);
    inline("apollo", `function initApollo(){var n=Math.random().toString(36).substring(7),o=document.createElement("script");
        o.src="https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache="+n,o.async=!0,o.defer=!0,
        o.onload=function(){window.trackingFunctions.onLoad({appId:"694ebd7ef4f417000d71c895"})},
        document.head.appendChild(o)}initApollo();`);
    inline("unify-intent", `!function(){var e=["identify","page","startAutoPage","stopAutoPage","startAutoIdentify","stopAutoIdentify"];
        function t(o){return Object.assign([],e.reduce(function(r,n){return r[n]=function(){return o.push([n,[].slice.call(arguments)]),o},r},{}))}
        window.unify||(window.unify=t(window.unify)),window.unifyBrowser||(window.unifyBrowser=t(window.unifyBrowser));
        var n=document.createElement("script");n.async=!0,
        n.setAttribute("src","https://tag.unifyintent.com/v1/${UNIFY_TAG_ID}/script.js"),
        n.setAttribute("data-api-key","${UNIFY_API_KEY}"),
        n.setAttribute("id","unifytag"),(document.body||document.head).appendChild(n)}();`);
    src("claydar-init", "https://static.claydar.com/init.v1.js?id=cqOWdnAP2g");
    inline("avoca-utm-tracking", `(function () {
          "use strict";
          var UTM_KEYS = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];
          var STORAGE_KEY = "avoca_utm";
          var MODEL = "first";
          function loadStored() {
            try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
            catch (e) { return {}; }
          }
          function capture() {
            var p = new URLSearchParams(window.location.search);
            var incoming = {};
            UTM_KEYS.forEach(function (k) { var v = p.get(k); if (v) incoming[k] = v; });
            var stored = loadStored();
            if (Object.keys(incoming).length) {
              UTM_KEYS.forEach(function (k) {
                if (!incoming[k]) return;
                if (MODEL === "last" || !stored[k]) stored[k] = incoming[k];
              });
              if (!stored.landing_page) stored.landing_page = window.location.href;
              if (!stored.referrer && document.referrer) stored.referrer = document.referrer;
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)); } catch (e) {}
            }
            return stored;
          }
          var utms = capture();
          function fill(form) {
            if (!form) return;
            UTM_KEYS.forEach(function (k) {
              var field = form.querySelector('input[name="' + k + '"]');
              if (field && utms[k]) {
                field.value = utms[k];
                field.dispatchEvent(new Event("input", { bubbles: true }));
                field.dispatchEvent(new Event("change", { bubbles: true }));
              }
            });
          }
          function fillNative() { document.querySelectorAll("form").forEach(fill); }
          if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fillNative);
          } else {
            fillNative();
          }
          window.addEventListener("message", function (event) {
            if (event.data && event.data.type === "hsFormCallback"
                && event.data.eventName === "onFormReady") {
              setTimeout(function () {
                var hsForm = document.querySelector("form.hs-form")
                          || document.querySelector(".hbspt-form form");
                fill(hsForm);
              }, 0);
            }
          }, false);
        })();`);
  }

  // ---- ConsentProvider.tsx: Chili Piper is Essential in Osano, deployed on the phased-demo master inbound router (Dec 15, RevOps)
  const PATHS_WITHOUT_CHILIPIPER = new Set(["/refer-a-friend", "/try-avoca-hubspot"]);
  const CHILIPIPER_FORM_IDS = ["8df94ffc-8d98-47bb-aa0e-43451114a0b9"];  // + PARTNER_FORM_OVERRIDES on live (HubSpot embeds; this site has none)
  const CHILIPIPER_FALLBACK_FORM_IDS = ["fallback-form"];
  function deployChiliPiper() {
    if (PATHS_WITHOUT_CHILIPIPER.has(location.pathname)) return;
    const CP = window.ChiliPiper;
    if (CP && typeof CP.deploy === "function") {
      CP.deploy("avoca", "phased-demo---2026-territories---master-inbound-router", { formType: "Hubspot", formIds: CHILIPIPER_FORM_IDS });
      CP.deploy("avoca", "phased-demo---2026-territories---master-inbound-router", { formType: "HTML", formIds: CHILIPIPER_FALLBACK_FORM_IDS });
      return;
    }
    setTimeout(deployChiliPiper, 50);
  }
  function chiliPiper() {
    if (PATHS_WITHOUT_CHILIPIPER.has(location.pathname) || document.querySelector('script[src*="chilipiper.com/concierge-js"]')) return;
    const s = src("chilipiper-concierge", "https://avoca.chilipiper.com/concierge-js/cjs/concierge.js", { crossorigin: "anonymous" });
    if (s) s.addEventListener("load", deployChiliPiper);
  }

  // ---- lib/consent/osano.ts + googleConsentMode.ts
  const EMPTY = { essential: false, analytics: false, marketing: false, personalization: false, ready: false };
  const toFlags = (c) => !c ? { ...EMPTY, essential: true, ready: true }  // no saved preferences yet: Osano still allows ESSENTIAL
    : { essential: c.ESSENTIAL === "ACCEPT", analytics: c.ANALYTICS === "ACCEPT", marketing: c.MARKETING === "ACCEPT", personalization: c.PERSONALIZATION === "ACCEPT", ready: true };
  function updateGoogleConsentFromOsano(flags) {
    if (!flags.ready) return;
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(["consent", "update", {
      analytics_storage: flags.analytics ? "granted" : "denied",
      ad_storage: flags.marketing ? "granted" : "denied",
      ad_user_data: flags.marketing ? "granted" : "denied",
      ad_personalization: flags.marketing ? "granted" : "denied",
      personalization_storage: flags.personalization ? "granted" : "denied",
    }]);
  }
  window.avocaConsent = { ...EMPTY };
  function apply(flags) {
    updateGoogleConsentFromOsano(flags);
    window.avocaConsent = flags;
    if (flags.essential) chiliPiper();
    if (!TRACK) return;
    if (flags.analytics) analyticsScripts();
    if (flags.marketing) marketingScripts();
  }
  const handleConsent = (c) => apply(toFlags(c ?? window.Osano?.cm?.getConsent()));
  const attach = () => {
    const cm = window.Osano?.cm; if (!cm) return false;
    cm.addEventListener("osano-cm-consent-saved", handleConsent);
    cm.addEventListener("osano-cm-initialized", handleConsent);
    handleConsent(cm.getConsent());
    return true;
  };
  const start = () => {
    if (attach()) return;
    window.Osano?.("onInitialized", handleConsent);
    window.Osano?.("onConsentSaved", handleConsent);
    const poll = setInterval(() => { if (attach()) clearInterval(poll); }, 50);
  };
  window.avocaOpenCookiePreferences = () => window.Osano?.cm?.showDrawer();
  // (Dec 14) "Your Privacy Choices" (the privacy policy's opt-out link) replaces Osano's floating cookie icon: any
  // [data-privacy-choices] link opens Osano's preferences drawer; without Osano it falls through to the policy's "Your Choices".
  // on window, capture: runs before btn.js's page-exit wipe (document capture) on full-screen pages
  window.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-privacy-choices]"); if (!a || !window.Osano?.cm) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.Osano.cm.showDrawer();
  }, true);
  // (Dec 16) the footer's "Cookie Preferences" button does exactly what Osano's floating cookie icon does: opens the preferences drawer
  window.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-cookie-prefs]"); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.avocaOpenCookiePreferences();
  }, true);
  // pages without the site footer (demo, partner, talk, podcast, 404...) get the same link, in a quiet line at the end of the page
  const addLink = () => {
    if (document.querySelector("[data-privacy-choices]")) return;
    const p = document.createElement("p"); p.className = "pc-line";
    p.innerHTML = '<a href="/legal/privacy-policy">Privacy Policy</a><a href="/legal/privacy-policy#your-choices" data-privacy-choices>Your Privacy Choices</a>';
    const st = document.createElement("style");
    st.textContent = ".pc-line{display:flex;gap:16px;justify-content:center;margin:0;padding:20px 24px 24px;font:500 12px/1.2 'Instrument Sans',system-ui,sans-serif}"
      + ".pc-line a{color:inherit;opacity:.8;text-decoration:none}.pc-line a:hover,.pc-line a:focus-visible{opacity:1;text-decoration:underline}"
      + ".pc-line.pc-pin{position:fixed;left:0;bottom:0;z-index:30;justify-content:flex-start;padding:12px 16px;pointer-events:none}.pc-line.pc-pin a{pointer-events:auto}";
    document.head.appendChild(st); document.body.appendChild(p);
    // full-screen pages (no page scroll): pin it to the bottom-left corner as small text so it stays reachable
    const cs = getComputedStyle(document.body), root = getComputedStyle(document.documentElement);
    if (/hidden|clip/.test(cs.overflowY + root.overflowY) || document.documentElement.scrollHeight <= innerHeight + 2) p.classList.add("pc-pin");
  };
  document.readyState === "complete" ? addLink() : addEventListener("load", addLink);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
