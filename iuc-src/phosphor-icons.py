# (Dec 14) Esteban: the demo players use Phosphor icons (Bold, like the rest of the site), not Font Awesome.
# Ava's files carry FA path data in a const ICONS map; this swaps every entry for its Phosphor Bold glyph (viewBox 256).
# Run after make-players.mjs:  python3 phosphor-icons.py  (paths are saved in phosphor-icons.json, so no extra dependency)
import json, re, glob, os
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(here, "phosphor-icons.json")))
MAP = {"play": "Play", "pause": "Pause", "forward": "FastForward", "calendar": "CalendarBlank", "shield-check": "ShieldCheck",
       "circle": "Circle", "clipboard": "Clipboard", "location-dot": "MapPin", "tag": "Tag", "triangle-exclamation": "Warning",
       "user": "User", "wrench": "Wrench", "check": "Check", "clipboard-check": "ClipboardText", "headset": "Headset",
       "lightbulb": "Lightbulb", "list-check": "ListChecks", "phone": "Phone", "square": "Square", "xmark": "X", "bolt": "Lightning",
       "bullhorn": "Megaphone", "car": "Car", "comment-sms": "ChatText", "file-invoice-dollar": "Invoice", "globe": "Globe",
       "house": "House", "paper-plane": "PaperPlaneTilt", "stopwatch": "Timer", "truck-fast": "Truck", "truck": "Truck"}
for f in sorted(glob.glob(os.path.join(here, "players", "*.tsx"))):
    s = open(f).read()
    m = re.search(r'(const ICONS: Record<string, \{ vb: string; d: string \}> = )(\{.*?\})\n', s, re.S)
    icons = json.loads(m.group(2))
    for k in icons:
        n = MAP[k.split(":", 1)[1]]  # KeyError = a new FA icon in Ava's files: add it to MAP and phosphor-icons.json
        icons[k] = {"vb": "0 0 256 256", "d": P[n]}
    s = s[:m.start()] + "// Phosphor Bold (phosphor-icons.py), replacing Ava's FA7 glyphs\n" + m.group(1) + json.dumps(icons, separators=(",", ":")) + "\n" + s[m.end():]
    open(f, "w").write(s)
    print("phosphor:", os.path.basename(f), len(icons), "icons")
