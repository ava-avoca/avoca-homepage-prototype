// Roofing · outbound text (written thread, made-up names). Standalone: paste this one file into Framer as a code file named RoofingOutboundText.
// Avoca text player (v3): Speed to Lead and outbound texting as a Framer code component, built on the call player (v7).
// Same chrome as the call player: call-type tag, play / pause, next checkpoint, the timeline with a scrub square on hover,
// the info panel and the end card. The waveform and captions are swapped for a text thread (Figma Website 3346:477).
// Standalone: its data is inlined below.
// v2: the thread is Regular weight in standard text colours (black on gray, white on green, neutral gray labels);
// **…** in a message's text shows as bold, for the details only Avoca would know.
// v3: those bits land in Regular with the rest of the bubble, then turn bold a beat later, so it reads as our highlight.
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
type TextMsg = { t: number; who: "A" | "C" | "S"; text: string; typing?: number }
type TextData = { name: string; tag: string; tagIcon: string; cols: string[]; customer: string; lead: number;
  end: number; total: number; nodes: number[]; ev: [number, number, string, string][]; msgs: TextMsg[] }

const TEXTS: Record<string, TextData> = {"1":{"name":"Avoca-text-roofing-outbound-old-lead-revival","tag":"Old Lead Revival","tagIcon":"comment-sms","cols":["Campaign","Customer","Notes","Appointment"],"customer":"Carol","lead":0.6,"end":35.25,"total":38.85,"nodes":[2.3,7.85,27.2,29.23],"ev":[[1.02,0,"done","Pitched, not booked"],[1.25,1,"proc","Matching CRM"],[2.45,1,"done","Estimate · May 2026"],[8.15,2,"done","Over budget"],[19.4,2,"done","Financing · spouse"],[19.7,3,"proc","Checking schedule"],[29.3,3,"done","Booked · Sat 10 AM"]],"msgs":[{"t":0.8,"who":"S","text":"Old lead revival · Tue 10:20 AM"},{"t":2.3,"who":"A","text":"Hi **Carol**, it's Alex with Stonebridge Roofing. You got a **roof replacement estimate** from us in **May**. Still weighing it, or have you moved on?","typing":1.55},{"t":6.05,"who":"S","text":"3 hours later"},{"t":7.85,"who":"C","text":"Still need it honestly. It was more than we wanted to spend, so we kept putting it off","typing":6.8},{"t":11.97,"who":"A","text":"Totally fair. We now offer **financing from $129/mo**, and your estimator can **revisit the quote** to fit your budget.","typing":11.22},{"t":15.95,"who":"A","text":"Want me to set up a quick visit before winter?","typing":15.42},{"t":19.18,"who":"C","text":"Ok sure. Can it be when my husband's home? He'll want to be there","typing":18.12},{"t":22.7,"who":"A","text":"Of course, we like both homeowners there. Still **52 Hawthorn Ln**? We have **Thursday at 5 PM** or **Saturday at 10 AM**.","typing":21.95},{"t":27.2,"who":"C","text":"Saturday at 10 works","typing":26.15},{"t":29.23,"who":"A","text":"You're booked for **Saturday at 10 AM** at **52 Hawthorn Ln**. Your estimator will bring **financing options** and text when they're on the way.","typing":28.48},{"t":33.73,"who":"C","text":"Thank you!","typing":32.68}]}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function RoofingOutboundText(props: Props) {
    const { example = "1", layout = "auto", autoPlay = false, agentLabel = "Avoca AI: Alex", previewTime = 20, style } = props
    const D = TEXTS[example] || TEXTS["1"]
    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    // fit the fixed-size stage into whatever box Framer gives us
    const rootRef = useRef<HTMLDivElement>(null)
    const [box, setBox] = useState({ w: 960, h: 540 })
    useLayoutEffect(() => {
        const el = rootRef.current
        if (!el) return
        const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])
    const mobile = layout === "mobile" || (layout === "auto" && box.w / Math.max(1, box.h) < 1)
    const L = mobile ? MOBILE : DESKTOP
    const scale = Math.min(box.w / L.W, box.h / L.H) || 0.5

    useEffect(() => {
        if (document.getElementById("avoca-instrument-sans")) return
        const l = document.createElement("link")
        l.id = "avoca-instrument-sans"
        l.rel = "stylesheet"
        l.href = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&display=swap"
        document.head.appendChild(l)
    }, [])

    // ---- clock ----
    const ck = useRef({ playing: false, base: 0, start: 0 })
    const [clock, setClock] = useState(0)
    const [playing, setPlaying] = useState(false)
    const now = useCallback(() => {
        const c = ck.current
        return c.base + (c.playing ? (performance.now() - c.start) / 1000 : 0)
    }, [])
    const seek = useCallback(
        (x: number) => {
            x = Math.max(0, Math.min(D.total, x))
            ck.current.base = x
            ck.current.start = performance.now()
            setClock(x)
        },
        [D]
    )
    const pause = useCallback(() => {
        const c = ck.current
        if (!c.playing) return
        const x = now()
        c.playing = false
        c.base = x
        setPlaying(false)
        setClock(x)
    }, [now])
    const play = useCallback(() => {
        const c = ck.current
        if (c.playing) return
        let x = now()
        if (x >= D.total - 0.05) x = 0
        c.playing = true
        setPlaying(true)
        seek(x)
    }, [D, now, seek])

    // new example: back to the start
    useEffect(() => {
        if (isCanvas) return
        ck.current = { playing: false, base: 0, start: 0 }
        setPlaying(false)
        setClock(0)
        if (autoPlay) play()
    }, [example, isCanvas]) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!playing) return
        let raf = 0
        const tick = () => {
            const x = now()
            if (x >= D.total) {
                ck.current.playing = false
                ck.current.base = D.total
                setPlaying(false)
                setClock(D.total)
                return
            }
            setClock(x)
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [playing, now, D])

    const t = isCanvas ? previewTime : clock

    // ---- checkpoints and scrubbing ----
    const checkpoints = useMemo(() => [D.lead, ...D.nodes, D.end], [D])
    const nextCheckpoint = () => {
        const x = now()
        const n = checkpoints.find((c) => c > x + 0.15)
        seek(n ?? D.total)
    }
    const trackRef = useRef<HTMLDivElement>(null)
    const [hover, setHover] = useState(false)
    const [drag, setDrag] = useState(false)
    const fracToTime = (clientX: number) => {
        const r = trackRef.current!.getBoundingClientRect()
        return D.lead + Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * (D.end - D.lead)
    }

    const cols = useMemo(() => panel(D, t), [D, t])
    const boldW = useBoldWidths(D, L.b.fs)
    const pct = Math.max(0, Math.min(1, (t - D.lead) / (D.end - D.lead))) * 100
    const handle = hover || drag

    // typing dots: the next message that is typing but hasn't landed
    const typing = D.msgs.find((m) => m.typing !== undefined && m.typing <= t && t < m.t)
    const typingIn = typing ? ease(clamp((t - typing.typing!) / 0.2)) * ease(clamp((typing.t - t) / 0.12)) : 0

    return (
        <div ref={rootRef} style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", background: SAND, userSelect: "none" }}>
            <div
                style={{
                    position: "absolute", left: "50%", top: "50%", width: L.W, height: L.H, transformOrigin: "center",
                    transform: `translate(-50%, -50%) scale(${scale})`, fontFamily: FONT, fontWeight: 500, color: NAVY,
                }}
            >
                {/* thread: newest at the bottom, older bubbles slide up and fade under the top edge */}
                <div
                    style={{
                        position: "absolute", left: L.chat.l, right: L.chat.r, top: L.chat.top, height: L.chat.bottom - L.chat.top, overflow: "hidden",
                        display: "flex", flexDirection: "column", justifyContent: "flex-end", fontWeight: 400,
                        maskImage: `linear-gradient(to bottom, transparent 0, #000 ${L.chat.fade}px)`, WebkitMaskImage: `linear-gradient(to bottom, transparent 0, #000 ${L.chat.fade}px)`,
                    }}
                >
                    {D.msgs.map((m, i) => {
                        if (t < m.t) return null
                        const k = ease(clamp((t - m.t) / 0.32))
                        const first = i === 0 || D.msgs[i - 1].who !== m.who
                        return (
                            <div key={i} style={{ display: "grid", gridTemplateRows: `${k}fr`, flex: "none" }}>
                                <div style={{ minHeight: 0, overflow: "hidden" }}>
                                    <Bubble m={m} first={first} k={k} b={ease(clamp((t - m.t - BOLD_DELAY) / BOLD_RAMP))} bw={boldW} L={L} label={m.who === "A" ? agentLabel : D.customer} />
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* typing dots */}
                <div style={{ position: "absolute", left: L.chat.l, right: L.chat.r, top: L.chat.bottom, height: L.chat.typing, display: "flex", alignItems: "center", justifyContent: typing?.who === "C" ? "flex-end" : "flex-start" }}>
                    {typing && (
                        <div style={{ ...bubbleStyle(typing.who, L), padding: L.b.typPad, display: "flex", gap: L.b.dot * 0.6, opacity: typingIn, transform: `scale(${0.85 + 0.15 * typingIn})`, transformOrigin: typing.who === "C" ? "right bottom" : "left bottom" }}>
                            {[0, 1, 2].map((d) => (
                                <div key={d} style={{ width: L.b.dot, height: L.b.dot, borderRadius: "50%", background: typing.who === "C" ? "#fff" : MUTED, opacity: 0.35 + 0.55 * Math.max(0, Math.sin((t - typing.typing!) * 7 - d * 0.9)) }} />
                            ))}
                            <Tail who={typing.who} L={L} />
                        </div>
                    )}
                </div>

                {/* call-type tag */}
                <div style={{ position: "absolute", left: L.tag.x, top: L.tag.y, background: "#F6F5F2", boxShadow: `${L.tag.sh}px ${L.tag.sh}px 0 ${NAVY}`, display: "flex", alignItems: "center", gap: L.tag.gap, padding: L.tag.pad, fontSize: L.tag.fs, letterSpacing: 0.2, whiteSpace: "nowrap" }}>
                    <div style={{ ...BTN, width: L.tag.bw, height: L.tag.bh }}><Icon n={"s:" + D.tagIcon} h={L.tag.ic} /></div>
                    <span>{D.tag}</span>
                </div>

                {/* play / pause and next checkpoint */}
                <div style={{ position: "absolute", left: L.side, top: L.btn.y }}>
                    <SlabButton label={playing ? "Pause" : "Play"} icon={playing ? "pause" : "play"} onClick={() => (playing ? pause() : play())} w={L.btn.w} h={L.btn.h} ic={L.btn.ic} />
                </div>
                <div style={{ position: "absolute", right: L.side, top: L.btn.y }}>
                    <SlabButton label="Next checkpoint" icon="forward" onClick={nextCheckpoint} w={L.btn.w} h={L.btn.h} ic={L.btn.ic} />
                </div>

                {/* timeline: checkpoints, plus the play square on hover to scrub */}
                <div
                    onPointerEnter={() => setHover(true)}
                    onPointerLeave={() => setHover(false)}
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId)
                        setDrag(true)
                        seek(fracToTime(e.clientX))
                    }}
                    onPointerMove={(e) => drag && seek(fracToTime(e.clientX))}
                    onPointerUp={(e) => {
                        e.currentTarget.releasePointerCapture(e.pointerId)
                        setDrag(false)
                    }}
                    style={{ position: "absolute", left: L.side - 24, right: L.side - 24, top: L.prog - 22, height: 60, cursor: drag ? "grabbing" : "pointer", touchAction: "none" }}
                >
                    <div ref={trackRef} style={{ position: "absolute", left: 24, right: 24, top: 22, height: 16 }}>
                        <div style={{ position: "absolute", left: 0, right: 0, top: 6, height: 4, background: TRACK }} />
                        <div style={{ position: "absolute", left: 0, top: 6, height: 4, background: NAVY, width: pct + "%" }} />
                        {checkpoints.map((c, i) => (
                            <div key={i} style={{ position: "absolute", top: 0, width: 16, height: 16, marginLeft: -8, left: (100 * (c - D.lead)) / (D.end - D.lead) + "%", background: t >= c - 0.01 ? NAVY : TRACK }} />
                        ))}
                        <div
                            style={{
                                ...BTN, position: "absolute", top: 8 - L.knob.h / 2, left: pct + "%", marginLeft: -L.knob.w / 2, width: L.knob.w, height: L.knob.h,
                                opacity: handle ? 1 : 0, transform: `scale(${handle ? (drag ? 1.08 : 1) : 0.6})`, transition: "opacity .15s ease, transform .15s ease", pointerEvents: "none",
                            }}
                        >
                            <Icon n={drag ? "slp:play" : "sl:play"} h={L.knob.ic} />
                        </div>
                    </div>
                </div>

                {/* info panel */}
                <div style={{ position: "absolute", left: 0, right: 0, top: L.panel, bottom: 0, borderTop: `2px solid ${LINE}`, ...(mobile ? { display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" } : { display: "flex" }) }}>
                    {D.cols.map((c, ci) => {
                        const v = cols[ci]
                        return (
                            <div key={ci} style={{ position: "relative", overflow: "hidden", padding: L.col.pad, flex: mobile ? undefined : FLEX[ci], borderLeft: (mobile ? ci % 2 : ci) ? `2px solid ${LINE}` : "none", borderTop: mobile && ci >= 2 ? `2px solid ${LINE}` : "none" }}>
                                <div style={{ position: "absolute", inset: 0, background: BLUE, opacity: v.flash }} />
                                <div style={{ position: "relative", fontSize: 28, color: GRAY, display: "flex", alignItems: "center", gap: 12, height: 34 }}>
                                    <Icon n={"s:" + (CICON[c] || "circle")} h={26} />
                                    <span>{c}</span>
                                </div>
                                <div style={{ position: "relative", marginTop: 16, fontSize: L.col.fs, whiteSpace: "nowrap", height: 48, display: "flex", alignItems: "center", opacity: v.opacity, transform: `translateY(${v.y}px)`, color: v.color }}>
                                    {v.text}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* end card */}
                {props.endCard !== false && (
                    <div style={{ position: "absolute", inset: 0, background: SAND, display: "flex", alignItems: "center", justifyContent: "center", opacity: clamp((t - D.end - 1.2) / 0.5), pointerEvents: t > D.end + 1.2 ? "auto" : "none" }}>
                        <div style={{ width: L.logo }} dangerouslySetInnerHTML={{ __html: LOGO_SVG.replace("<svg ", '<svg style="width:100%;height:auto;display:block" ') }} />
                        <button aria-label="Replay" onClick={() => { seek(0); play() }} style={{ ...RESET, position: "absolute", inset: 0, cursor: "pointer", background: "transparent" }} />
                    </div>
                )}
            </div>
        </div>
    )
}

type Props = {
    example?: string
    layout?: "auto" | "desktop" | "mobile"
    autoPlay?: boolean
    endCard?: boolean
    agentLabel?: string
    previewTime?: number
    style?: CSSProperties
}

addPropertyControls(RoofingOutboundText, {
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    agentLabel: { type: ControlType.String, title: "Agent label", defaultValue: "Avoca AI: Alex" },
    previewTime: { type: ControlType.Number, title: "Canvas frame", min: 0, max: 60, step: 0.5, unit: "s", defaultValue: 20 },
})

// ---------------------------------------------------------------------------------------------------------------
type Text = (typeof TEXTS)[string]
type Msg = Text["msgs"][number]
type Lay = typeof DESKTOP
const SAND = "#EFE8DC", NAVY = "#0D204F", BLUE = "#0072CE", CREAM = "#F5F2ED", GRAY = "#A29D94", LINE = "#CDC6B9", TRACK = "#A9ABB4"
// bubble colours and standard (unbranded) text colours from the Figma reference (Website 3346:477)
const AGENT_BG = "#E2E2E3", CUSTOMER_BG = "#64DA6B", INK = "#000000", MUTED = "#8A8A8E"
const FONT = '"Instrument Sans", "Inter", system-ui, sans-serif'
const FLEX = [1.05, 0.95, 1, 1.2]
const CICON: Record<string, string> = {
    Customer: "user", Issue: "triangle-exclamation", Notes: "clipboard", Appointment: "calendar",
    Lead: "globe", "First reply": "stopwatch", Campaign: "bullhorn",
    Crew: "truck-fast", Vehicle: "car", Delivery: "truck", Quote: "file-invoice-dollar",
}
const BTN: CSSProperties = { background: NAVY, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }
const RESET: CSSProperties = { border: "none", padding: 0, margin: 0, cursor: "pointer", font: "inherit", outline: "none" }

// stage layouts in design pixels (chrome matches the v7 call player)
const DESKTOP = {
    W: 1920, H: 1080, side: 96,
    tag: { x: 64, y: 52, fs: 40, gap: 24, pad: "16px 46px 16px 16px", sh: 12, bw: 64, bh: 68, ic: 32 },
    chat: { l: 430, r: 430, top: 178, bottom: 692, fade: 110, typing: 84 },
    b: { fs: 36, max: 740, pad: "20px 30px", radius: 32, gap: 18, label: 24, labelGap: 10, sys: 26, typPad: "24px 30px", dot: 16, tail: 18 },
    btn: { y: 704, w: 72, h: 77, ic: 36 },
    prog: 818, knob: { w: 40, h: 42, ic: 18 }, panel: 872, col: { pad: "38px 0 0 56px", fs: 40 }, logo: 520,
}
const MOBILE: Lay = {
    W: 1080, H: 1280, side: 52,
    tag: { x: 52, y: 52, fs: 34, gap: 20, pad: "14px 36px 14px 14px", sh: 10, bw: 56, bh: 60, ic: 28 },
    chat: { l: 52, r: 52, top: 178, bottom: 690, fade: 100, typing: 80 },
    b: { fs: 36, max: 780, pad: "20px 28px", radius: 32, gap: 16, label: 24, labelGap: 10, sys: 26, typPad: "22px 28px", dot: 15, tail: 18 },
    btn: { y: 778, w: 64, h: 68, ic: 32 },
    prog: 872, knob: { w: 40, h: 42, ic: 18 }, panel: 936, col: { pad: "34px 0 0 52px", fs: 38 }, logo: 440,
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => x * x * (3 - 2 * x)

function bubbleStyle(who: string, L: Lay): CSSProperties {
    const c = who === "C"
    return { position: "relative", background: c ? CUSTOMER_BG : AGENT_BG, color: c ? "#fff" : INK, borderRadius: L.b.radius, padding: L.b.pad, fontSize: L.b.fs, lineHeight: 1.3, letterSpacing: -0.1, maxWidth: L.b.max }
}

// the little tail under each bubble, as in the Figma reference
function Tail({ who, L }: { who: string; L: Lay }) {
    const c = who === "C", s = L.b.tail
    return (
        <svg viewBox="0 0 20 16" style={{ position: "absolute", bottom: -s * 0.55, [c ? "right" : "left"]: s * 0.7, width: s * 1.25, height: s, transform: c ? "scaleX(-1)" : undefined }}>
            <path d="M0 0 H20 C14 6 8 12 0 16 C3 10 4 5 0 0 Z" fill={c ? CUSTOMER_BG : AGENT_BG} />
        </svg>
    )
}

function Bubble({ m, first, k, b, bw, L, label }: { m: Msg; first: boolean; k: number; b: number; bw: BoldWidths; L: Lay; label: string }) {
    if (m.who === "S")
        return (
            <div style={{ textAlign: "center", fontSize: L.b.sys, color: MUTED, letterSpacing: 0.3, padding: `${L.b.gap * 1.4}px 0 ${L.b.gap * 0.6}px`, opacity: k }}>{m.text}</div>
        )
    const c = m.who === "C"
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: c ? "flex-end" : "flex-start", paddingTop: first ? L.b.gap * 1.6 : L.b.gap, paddingBottom: L.b.tail * 0.6 }}>
            {first && <div style={{ fontSize: L.b.label, color: MUTED, letterSpacing: 0.3, margin: `0 ${L.b.radius * 0.6}px ${L.b.labelGap}px` }}>{label}</div>}
            <div style={{ ...bubbleStyle(m.who, L), opacity: k, transform: `translateY(${((1 - k) * 18).toFixed(1)}px) scale(${(0.94 + 0.06 * k).toFixed(3)})`, transformOrigin: c ? "right bottom" : "left bottom", textWrap: "pretty" } as CSSProperties}>
                {rich(m.text, b, bw)}
                <Tail who={m.who} L={L} />
            </div>
        </div>
    )
}

// **bold** spans inside a message: Regular when the bubble lands, then they ease to SemiBold (b goes 0 → 1)
const BOLD_DELAY = 0.55 // seconds after the bubble lands
const BOLD_RAMP = 0.4
const LS = -0.1 // the bubble's letter-spacing
function rich(text: string, b: number, bw: BoldWidths) {
    const wt = Math.round(400 + 200 * b)
    return text.split(/\*\*(.+?)\*\*/g).map((part, i) => {
        if (i % 2 === 0) return part
        // while it's lighter than SemiBold, track it out to its SemiBold width so no word jumps lines when it turns bold
        const m = bw[part], x = (wt - 400) / 20, j = Math.min(9, Math.floor(x))
        const extra = m && m.n > 0 ? (m.w[10] - (m.w[j] + (m.w[j + 1] - m.w[j]) * (x - j))) / m.n : 0
        return <b key={i} style={{ fontWeight: wt, letterSpacing: LS + extra }}>{part}</b>
    })
}

// each bold phrase's width at weights 400–600 (every 20) and per 1px of letter-spacing, measured once the font is in
type BoldWidths = Record<string, { w: number[]; n: number }>
function useBoldWidths(D: Text, fs: number): BoldWidths {
    const [widths, setWidths] = useState<BoldWidths>({})
    useEffect(() => {
        let live = true
        const measure = () => {
            if (!live) return
            const el = document.createElement("span")
            Object.assign(el.style, { position: "absolute", left: "-99999px", top: "0", whiteSpace: "pre", visibility: "hidden", fontFamily: FONT, fontSize: fs + "px" })
            document.body.appendChild(el)
            const out: BoldWidths = {}
            for (const msg of D.msgs)
                for (const [, s] of msg.text.matchAll(/\*\*(.+?)\*\*/g)) {
                    el.textContent = s
                    el.style.letterSpacing = LS + "px"
                    const w: number[] = []
                    for (let wt = 400; wt <= 600; wt += 20) {
                        el.style.fontWeight = String(wt)
                        w.push(el.getBoundingClientRect().width)
                    }
                    el.style.letterSpacing = LS + 1 + "px"
                    out[s] = { w, n: el.getBoundingClientRect().width - w[10] }
                }
            el.remove()
            setWidths(out)
        }
        document.fonts.ready.then(measure)
        document.fonts.addEventListener("loadingdone", measure)
        return () => {
            live = false
            document.fonts.removeEventListener("loadingdone", measure)
        }
    }, [D, fs])
    return widths
}

function panel(D: Text, t: number) {
    return D.cols.map((_, ci) => {
        let ev: [number, number, string, string] | null = null
        for (const v of D.ev) if (v[1] === ci && v[0] <= t) ev = v
        if (!ev) return { text: "—", color: "#C3BDB2", opacity: 1, y: 0, flash: 0 }
        const dt = t - ev[0], st = ev[2], op = ease(clamp(dt / 0.3))
        const text = st === "proc" ? ev[3] + ".".repeat(1 + Math.floor((dt * 3) % 3)) : ev[3]
        const color = st === "proc" ? "rgba(13,32,79,.5)" : NAVY
        return { text, color, opacity: op, y: +((1 - op) * 12).toFixed(1), flash: st === "proc" ? 0 : 0.1 * (1 - clamp(dt / 1.0)) }
    })
}

// navy Slab button; its glyph switches to the Slab Press version while pressed (held at least 160 ms so a quick click shows it)
function SlabButton({ label, icon, onClick, w, h, ic }: { label: string; icon: string; onClick: () => void; w: number; h: number; ic: number }) {
    const [down, setDown] = useState(false)
    const since = useRef(0)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])
    const press = () => {
        clearTimeout(timer.current)
        since.current = performance.now()
        setDown(true)
    }
    const release = () => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setDown(false), Math.max(0, 160 - (performance.now() - since.current)))
    }
    return (
        <button
            aria-label={label}
            onClick={onClick}
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && press()}
            onKeyUp={release}
            onBlur={release}
            style={{ ...BTN, ...RESET, width: w, height: h }}
        >
            <Icon n={(down ? "slp:" : "sl:") + icon} h={ic} />
        </button>
    )
}

function Icon({ n, h }: { n: string; h: number }) {
    const i = ICONS[n]
    if (!i) return null
    const [, , w, hh] = i.vb.split(" ").map(Number)
    return (
        <svg viewBox={i.vb} style={{ height: h, width: (h * w) / hh, display: "block", flex: "none" }}>
            <path fill="currentColor" d={i.d} />
        </svg>
    )
}

// FA7 Slab Regular (play / pause / forward), Slab Press Regular (their pressed state) and Sharp Regular (everything else), v7.3.1 SVGs
const ICONS: Record<string, { vb: string; d: string }> = {"sl:play":{"vb":"0 0 504 540","d":"M72 90c0-25.6 13.6-49.2 35.7-62.2s49.4-13.1 71.6-.6l288 162C490 202 504 226 504 252l0 36c0 26-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450L72 90zm53.8 355.1c11 6.5 24.7 6.6 35.8 .3l288-162C461 277 468 265 468 252s-7-25-18.4-31.4l-288-162c-11.1-6.3-24.8-6.2-35.8 .3S108 77.2 108 90l0 324c0 12.8 6.8 24.6 17.8 31.1z"},"slp:play":{"vb":"0 0 504 540","d":"M107.7 63.8c22.1-12.9 49.4-13.1 71.6-.6l288 162C490 238 504 262 504 288s-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450l0-324c0-25.6 13.6-49.2 35.7-62.2zm54 30.8c-11.1-6.3-24.8-6.2-35.8 .3S108 113.2 108 126l0 324c0 12.8 6.8 24.6 17.8 31.1s24.7 6.6 35.8 .3l288-162C461 313 468 301 468 288s-7-25-18.4-31.4l-288-162z"},"sl:pause":{"vb":"0 0 432 540","d":"M72 36C32.2 36 0 68.2 0 108L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72L72 36zM36 396l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36zM306 36c-39.8 0-72 32.2-72 72l0 324c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72l-54 0zm90 72l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36z"},"slp:pause":{"vb":"0 0 432 540","d":"M72 72C32.2 72 0 104.2 0 144L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72L72 72zM36 144c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288zM306 72c-39.8 0-72 32.2-72 72l0 288c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72l-54 0zm-36 72c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288z"},"sl:forward":{"vb":"0 0 576 540","d":"M288 189L151.2 86.4c-21.8-16.4-51-19-75.4-6.8S36 116.7 36 144l0 252c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8L288 351 288 396c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8l144-108C565.3 332 576 310.7 576 288l0-36c0-22.7-10.7-44-28.8-57.6l-144-108c-21.8-16.4-51-19-75.4-6.8S288 116.7 288 144l0 45zM129.6 115.2l144 108C282.7 230 288 240.7 288 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S72 373.6 72 360l0-216c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4zM324 144c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4l144 108C534.7 230 540 240.7 540 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S324 373.6 324 360l0-216z"},"slp:forward":{"vb":"0 0 576 540","d":"M151.2 453.6c-21.8 16.4-51 19-75.4 6.8S36 423.3 36 396l0-216c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8L288 225 288 180c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8l144 108C565.3 244 576 265.3 576 288s-10.7 44-28.8 57.6l-144 108c-21.8 16.4-51 19-75.4 6.8S288 423.3 288 396l0-45-136.8 102.6zM324 396c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C534.7 310 540 299.3 540 288s-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S324 166.4 324 180l0 216zM288 288c0-11.3-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S72 166.4 72 180l0 216c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C282.7 310 288 299.3 288 288z"},"s:calendar":{"vb":"0 0 448 512","d":"M144 0l0 64 160 0 0-64 48 0 0 64 96 0 0 416-448 0 0-416 96 0 0-64 48 0zm0 112l-96 0 0 64 352 0 0-64-256 0zM48 224l0 208 352 0 0-208-352 0z"},"s:circle":{"vb":"0 0 512 512","d":"M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},"s:clipboard":{"vb":"0 0 384 512","d":"M80 144l0-64-32 0 0 384 288 0 0-384-32 0 0 64-224 0zM80 32l0-32 224 0 0 32 80 0 0 480-384 0 0-480 80 0zM256 48l-128 0 0 48 128 0 0-48z"},"s:location-dot":{"vb":"0 0 384 512","d":"M48 188.6c0 28.1 9.1 61 25.6 96.5 16.3 35.1 38.4 70.1 61.3 101.5 20.3 28 40.8 52.5 57.2 71.1 16.4-18.6 36.8-43.1 57.2-71.1 22.9-31.4 45-66.4 61.3-101.5 16.4-35.5 25.6-68.4 25.6-96.5 0-76.8-63.7-140.6-144-140.6S48 111.7 48 188.6zm336 0c0 111.2-104.3 242.8-159.1 304.4-10.2 11.5-18.7 20.5-24.5 26.5-5.3 5.5-8.4 8.5-8.4 8.5s-3-3-8.4-8.5C177.8 513.5 169.3 504.4 159.1 493 104.3 431.4 0 299.8 0 188.6 0 84.4 86 0 192 0S384 84.4 384 188.6zM224 192a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm-112 0a80 80 0 1 1 160 0 80 80 0 1 1 -160 0z"},"s:tag":{"vb":"0 0 576 512","d":"M72.4 16l-24 0 0 257.9 7 7 224 224 17 17 17-17 224-224 17-17-17-17-224-224-7-7-233.9 0zm24 238.1l0-190.1 190.1 0 200 200-190.1 190.1-200-200zm80-78.1a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"},"s:triangle-exclamation":{"vb":"0 0 576 512","d":"M315.4 33.9L533.7 432 560 480 16 480 42.3 432 260.6 33.9 288-16 315.4 33.9zM97.1 432L478.9 432 288 83.8 97.1 432zM316 396l-56 0 0-56 56 0 0 56zm-8.8-84l-38.4 0-12.8-120 64 0-12.8 120z"},"s:user":{"vb":"0 0 448 512","d":"M144 128a80 80 0 1 1 160 0 80 80 0 1 1 -160 0zM50.2 512l49.2-160 249.1 0 49.2 160 50.2 0-64-208-320 0-64 208 50.2 0zM224 256a128 128 0 1 0 0-256 128 128 0 1 0 0 256z"},"s:wrench":{"vb":"0 0 576 512","d":"M544 160.4c.1 2.5 .2 5 .2 7.6 0 92.8-75.2 168-168 168-16.6 0-32.7-2.4-47.9-6.9-283 283-175.2 175.2-216.1 216.1-.9-.9-33-33-96.2-96.2L-1 432c7.5-7.5 26.4-26.4 56.6-56.6L215.1 215.9c-4.5-15.2-6.9-31.3-6.9-47.9 0-92.8 75.2-168 168-168 .3 0 .5 0 .8 0 26.8 .1 52.2 6.5 74.7 17.9l1.2 .6c9.3 4.8 18 10.3 26.2 16.7-5.4 5.4-37 37-94.8 94.8l0 30.1 30.1 0c57.9-57.9 89.5-89.5 94.8-94.8 6.3 8.2 11.9 16.9 16.7 26.2l.6 1.2c10.4 20.6 16.6 43.6 17.7 67.9zM256.1 168c0 16 3.1 31.3 8.8 45.2l6 14.8-11.3 11.3-170.2 170.2-22.6 22.6 45.3 45.3 22.6-22.6 170.2-170.2 11.3-11.3 14.8 6c13.9 5.7 29.2 8.8 45.2 8.8 66.3 0 120-53.7 120-120 0-6.9-.6-13.7-1.7-20.3l-53.3 53.3-7 7-97.9 0 0-97.9 7-7 53.3-53.3c-6.6-1.1-13.4-1.7-20.3-1.7-66.3 0-120 53.7-120 120z"},"s:bolt":{"vb":"0 0 512 512","d":"M350.7-16l-6.9 6.6-304 288-43.7 41.4 187.4 0-54.1 177-9.5 31 42 0 6.9-6.6 304-288 43.7-41.4-187.4 0 54.1-177 9.5-31-42 0zM116.5 272L310.7 88c-29.2 95.7-44.7 146.3-46.4 152L396 240 201.8 424c29.2-95.6 44.7-146.3 46.4-152l-131.8 0z"},"s:bullhorn":{"vb":"0 0 512 512","d":"M384.5 67.8l43.5-35.8 52 0 0 448-52 0-43.5-35.8c-41.2-34-91.7-54.5-144.5-59.2l0 127-144 0 0-128-96 0 0-256 217.4 0c61-.2 120-21.4 167.1-60.2zM240 336l0 .9c64 4.8 125.2 29.2 175 70.3l17 14 0-330.3-17 14c-49.8 41-111 65.5-175 70.3L240 336zm-48 48l-48 0 0 80 48 0 0-80zM48 176l0 160 144 0 0-160-144 0z"},"s:car":{"vb":"0 0 512 512","d":"M112 32l-17.3 0-5.5 16.4-47.9 143.6-41.4 0 0 288 48 0 0-64 416 0 0 64 48 0 0-288-41.4 0-47.9-143.6-5.5-16.4-305.3 0zM420 192L92 192 129.3 80 382.7 80 420 192zM48 240l416 0 0 128-416 0 0-128zm64 96a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm320-32a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"},"s:comment-sms":{"vb":"0 0 512 512","d":"M96.3 402.9l10.7-26.2-17.8-22C63.1 322.4 48 282.7 48 240 48 136.8 138.2 48 256 48s208 88.8 208 192-90.2 192-208 192c-30.5 0-59.2-6-85.1-16.8l-16.8-7c-5.6 1.9-28.8 9.9-69.8 24l12-29.4zM0 512c34.9-12 85.7-29.5 152.5-52.4 31.6 13.1 66.7 20.4 103.5 20.4 141.4 0 256-107.5 256-240S397.4 0 256 0 0 107.5 0 240C0 294.4 19.3 344.6 51.8 384.8 32.7 431.8 15.4 474.2 0 512zM140.8 172.8c-23 0-41.6 18.6-41.6 41.6S117.8 256 140.8 256c5.3 0 9.6 4.3 9.6 9.6s-4.3 9.6-9.6 9.6l-41.6 0 0 32 41.6 0c23 0 41.6-18.6 41.6-41.6S163.8 224 140.8 224c-5.3 0-9.6-4.3-9.6-9.6s4.3-9.6 9.6-9.6l35.2 0 0-32-35.2 0zm188.8 41.6c0 23 18.6 41.6 41.6 41.6 5.3 0 9.6 4.3 9.6 9.6s-4.3 9.6-9.6 9.6l-41.6 0 0 32 41.6 0c23 0 41.6-18.6 41.6-41.6S394.2 224 371.2 224c-5.3 0-9.6-4.3-9.6-9.6s4.3-9.6 9.6-9.6l35.2 0 0-32-35.2 0c-23 0-41.6 18.6-41.6 41.6zm-19.2-25.6l0-16c-27 0-19.7 0-30.1 0l-4.5 8.5-20 37.8c-16.7-30.3-25.2-45.8-25.5-46.3-14.1 0-14.3 0-28.7 0l0 134.4 32 0 0-61.9c4.6 8.4 12.2 22.1 22.7 41.2 10.2-19.2 17.6-33.1 22.1-41.8l0 62.5 32 0 0-118.4z"},"s:file-invoice-dollar":{"vb":"0 0 384 512","d":"M176 48l-128 0 0 416 288 0 0-256-160 0 0-160zM316.1 160l-92.1-92.1 0 92.1 92.1 0zM48 0L224 0 384 160 384 512 0 512 0 0 48 0zM80 80l64 0 0 48-64 0 0-48zm0 80l64 0 0 48-64 0 0-48zm136 72l0 24 28 0 0 40-63.4 0c-4.7 0-8.6 3.8-8.6 8.6 0 4.1 2.9 7.6 6.9 8.4l34.1 6.8c22.7 4.5 39 24.5 39 47.6 0 22.5-15.3 41.4-36 46.9l0 25.6-40 0 0-24-36 0 0-40 63.4 0c4.7 0 8.6-3.8 8.6-8.6 0-4.1-2.9-7.6-6.9-8.4L171 352.2c-22.7-4.5-39-24.5-39-47.6 0-25.3 19.3-46.1 44-48.4l0-24.2 40 0z"},"s:globe":{"vb":"0 0 512 512","d":"M128.8 280c4.6 66.4 27.5 128 54.9 171.1-72.1-26.7-125.3-92.2-134.4-171.1l79.5 0zm48.1 0L335 280c-3.9 49.3-19.5 95.8-38.9 131.1-11.2 20.5-22.9 35.6-32.7 44.9-3.2 3-5.7 5-7.5 6.2-1.8-1.3-4.3-3.2-7.5-6.2-9.8-9.3-21.4-24.4-32.7-44.9-19.4-35.3-34.9-81.8-38.9-131.1zM335 232L177 232c3.9-49.3 19.5-95.8 38.9-131.1 11.2-20.5 22.9-35.6 32.7-44.9 3.2-3 5.7-5 7.5-6.2 1.8 1.3 4.3 3.2 7.5 6.2 9.8 9.3 21.4 24.4 32.7 44.9 19.4 35.3 34.9 81.8 38.9 131.1zm48.1 48l79.5 0c-9.1 78.9-62.3 144.4-134.4 171.1 27.3-43.1 50.3-104.7 54.9-171.1zm79.5-48l-79.5 0c-4.6-66.4-27.5-128-54.9-171.1 72.1 26.7 125.3 92.2 134.4 171.1zm-333.8 0l-79.5 0c9.1-78.9 62.3-144.4 134.4-171.1-27.3 43.1-50.3 104.7-54.9 171.1zM256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512z"},"s:house":{"vb":"0 0 576 512","d":"M288.4-8.8l16 14.4 232 208 17.9 16-32 35.7c-13.6-12.2-22.2-19.9-25.8-23.2l0 269.3-416 0 0-269.3c-3.7 3.3-12.3 11-25.8 23.2l-32-35.7 17.9-16 232-208 16-14.4zm0 64.5l-160 143.5 0 264.3 64 0 0-176 192 0 0 176 64 0 0-264.3-160-143.4zm-48 407.8l96 0 0-128-96 0 0 128z"},"s:paper-plane":{"vb":"0 0 640 512","d":"M322.2 287.8l185.1-185.1-124.7 338.4-60.4-153.4zm232.1-300L548.8-10.2 67.7 167.1 0 192C21.2 200.3 113.1 236.5 275.5 300.5 339.5 463 375.7 554.8 384 576l24.9-67.7 177.3-481.1 2-5.4 3.2-3.2-1.5-1.5 18.1-49.1-49.1 18.1-1.5-1.5-3.2 3.2zm-81 81L288.2 253.8 134.8 193.5 473.3 68.8z"},"s:stopwatch":{"vb":"0 0 448 512","d":"M144.4 0l160 0 0 48-56 0 0 25.3c49.6 5.5 94.1 27.7 127.8 61 16.6-16.6 30-30 40.2-40.2L450.4 128c-9.7 9.7-24.3 24.3-43.8 43.8 21.4 33.5 33.9 73.4 33.9 116.2 0 119.3-96.7 216-216 216S8.4 407.3 8.4 288c0-111.2 84-202.7 192-214.7l0-25.3-56 0 0-48zm80 120a168 168 0 1 0 0 336 168 168 0 1 0 0-336zm24 40l0 152-48 0 0-152 48 0z"},"s:truck-fast":{"vb":"0 0 640 512","d":"M112 80l320 0 0 276.1c-13.6 11.2-23.8 26.5-28.7 43.9l-102.6 0c-10.4-36.9-44.4-64-84.7-64s-74.2 27.1-84.7 64l-19.3 0 0-96 48 0 0-48-160 0 0 48 64 0 0 144 67.3 0c10.4 36.9 44.4 64 84.7 64s74.2-27.1 84.7-64l102.6 0c10.4 36.9 44.4 64 84.7 64s74.2-27.1 84.7-64l67.3 0 0-241.9-7-7-64-64-7-7-81.9 0 0-96-416 0 0 80 48 0 0-32zM64 160l-64 0 0 48 224 0 0-48-160 0zm416 96l0-80 62.1 0 49.9 49.9 0 30.1-112 0zm0 48l112 0 0 96-19.3 0c-10.4-36.9-44.4-64-84.7-64-2.7 0-5.4 .1-8 .4l0-32.4zM216 384a40 40 0 1 1 0 80 40 40 0 1 1 0-80zm272 0a40 40 0 1 1 0 80 40 40 0 1 1 0-80z"},"s:truck":{"vb":"0 0 576 512","d":"M48 80l0 320 19.3 0c10.4-36.9 44.4-64 84.7-64s74.2 27.1 84.7 64l102.6 0c4.9-17.4 15.1-32.7 28.7-43.9L368 80 48 80zM67.3 448l-67.3 0 0-416 416 0 0 96 81.9 0 7 7 64 64 7 7 0 241.9-67.3 0c-10.4 36.9-44.4 64-84.7 64s-74.2-27.1-84.7-64l-102.6 0c-10.4 36.9-44.4 64-84.7 64s-74.2-27.1-84.7-64zM416 256l112 0 0-30.1-49.9-49.9-62.1 0 0 80zm0 48l0 32.4c2.6-.2 5.3-.4 8-.4 40.3 0 74.2 27.1 84.7 64l19.3 0 0-96-112 0zM152 464a40 40 0 1 0 0-80 40 40 0 1 0 0 80zm272 0a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"}}

const LOGO_SVG = "<svg viewBox=\"0 0 119 30\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M15.6432 7.27325L15.4479 7.25825C11.3215 7.07296 7.21526 6.38192 3.24418 5.20512C4.70642 6.86265 8.86279 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0114 15.6261C23.1697 12.2309 25.7286 9.09104 28.6531 6.30177C25.964 6.80253 20.4255 7.65885 15.6482 7.27325H15.6432Z\" fill=\"#0D204F\"/>\n<path d=\"M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1488 28.9215C16.5594 29.8078 17.7262 30.1033 18.4974 29.4273C20.0698 28.0602 21.6371 26.6931 23.2096 25.321C23.6452 24.9404 23.8255 24.3495 23.6753 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z\" fill=\"#0D204F\"/>\n<path d=\"M1.33123 4.9248C0.499954 5.02495 -0.146023 5.81617 0.0292452 6.71254C0.429858 8.75567 0.830448 10.8038 1.22605 12.8469C1.33622 13.4128 1.7619 13.8685 2.31775 14.0137C4.67636 14.6447 7.03996 15.2757 9.39857 15.9066C7.04496 11.545 3.43445 7.30846 2.30773 6.02649L1.33123 4.91982V4.9248Z\" fill=\"#0D204F\"/>\n<path d=\"M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9924 1.11407 23.0243 0.438031C22.4785 0.252747 21.8726 0.392947 21.467 0.798568C19.7243 2.54624 17.9766 4.28892 16.234 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z\" fill=\"#0D204F\"/>\n<path d=\"M41.1007 22.5822C41.7317 20.9046 43.3491 19.7028 45.2471 19.7028C47.145 19.7028 48.7624 20.9046 49.3934 22.5822H52.7185L47.3252 7.56924C47.18 7.17363 46.8044 6.90822 46.3838 6.90822H44.1353C43.7147 6.90822 43.3341 7.17363 43.1939 7.56924L37.8007 22.5822H41.1007ZM42.9836 17.0838L45.2471 10.5338L47.165 16.0773L47.7709 17.8399C46.9897 17.5244 46.1384 17.3492 45.2471 17.3492C44.3557 17.3492 43.5094 17.5244 42.7282 17.8399L42.9886 17.0888L42.9836 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M72.9596 21.706C71.7327 21.0199 70.7612 20.0634 70.0452 18.8466C69.3291 17.6297 68.9685 16.2476 68.9685 14.7102C68.9685 13.1729 69.3291 11.8158 70.0452 10.594C70.7612 9.37709 71.7327 8.42062 72.9596 7.73457C74.1865 7.04852 75.5335 6.70299 76.9958 6.70299C78.458 6.70299 79.8251 7.04852 81.042 7.73457C82.2589 8.42062 83.2253 9.37709 83.9364 10.594C84.6475 11.8108 85.003 13.1829 85.003 14.7102C85.003 16.2376 84.6475 17.6297 83.9364 18.8466C83.2253 20.0634 82.2589 21.0199 81.032 21.706C79.8051 22.392 78.458 22.7375 76.9958 22.7375C75.5335 22.7375 74.1865 22.392 72.9596 21.706ZM79.4846 19.2923C80.2007 18.8666 80.7616 18.2557 81.1672 17.4645C81.5728 16.6732 81.7731 15.7519 81.7731 14.7053C81.7731 13.6587 81.5728 12.7422 81.1672 11.956C80.7616 11.1698 80.2007 10.5689 79.4846 10.1483C78.7685 9.72762 77.9372 9.52231 76.9958 9.52231C76.0543 9.52231 75.218 9.73263 74.4969 10.1483C73.7758 10.5639 73.205 11.1698 72.8044 11.956C72.3987 12.7422 72.1984 13.6587 72.1984 14.7053C72.1984 15.7519 72.3987 16.6732 72.8044 17.4645C73.21 18.2557 73.7708 18.8666 74.4969 19.2923C75.2231 19.7179 76.0543 19.9332 76.9958 19.9332C77.9372 19.9332 78.7685 19.7179 79.4846 19.2923Z\" fill=\"#0D204F\"/>\n<path d=\"M87.8425 10.5888C88.5385 9.37193 89.4849 8.42047 90.6918 7.73943C91.8936 7.05838 93.2457 6.71787 94.738 6.71787C96.4857 6.71787 98.018 7.16856 99.335 8.06494C100.652 8.96131 101.568 10.2032 102.094 11.7906H99.5854C98.9795 11.7906 98.3986 11.5302 98.033 11.0495C97.7376 10.6589 97.382 10.3484 96.9714 10.108C96.3204 9.73247 95.5693 9.54719 94.718 9.54719C93.8066 9.54719 92.9953 9.75752 92.2842 10.1882C91.5732 10.6138 91.0223 11.2147 90.6267 11.9959C90.2311 12.7771 90.0308 13.6835 90.0308 14.7301C90.0308 15.7767 90.2311 16.6731 90.6267 17.4543C91.0223 18.2355 91.5782 18.8464 92.2842 19.2721C92.9903 19.6977 93.8066 19.9131 94.718 19.9131C95.5693 19.9131 96.3204 19.7228 96.9714 19.3422C97.382 19.1018 97.7376 18.7863 98.033 18.3958C98.3986 17.915 98.9845 17.6496 99.5904 17.6496H102.099C101.573 19.252 100.662 20.4939 99.35 21.3853C98.043 22.2767 96.5057 22.7224 94.738 22.7224C93.2407 22.7224 91.8936 22.3818 90.6918 21.7008C89.4899 21.0198 88.5385 20.0733 87.8425 18.8615C87.1464 17.6496 86.8009 16.2725 86.8009 14.7351C86.8009 13.1978 87.1464 11.8157 87.8425 10.5988V10.5888Z\" fill=\"#0D204F\"/>\n<path d=\"M107.382 22.5822C108.013 20.9046 109.631 19.7028 111.529 19.7028C113.426 19.7028 115.044 20.9046 115.675 22.5822H119L113.607 7.56924C113.461 7.17363 113.086 6.90822 112.665 6.90822H110.417C109.996 6.90822 109.616 7.17363 109.475 7.56924L104.082 22.5822H107.382ZM109.265 17.0838L111.529 10.5338L113.446 16.0773L113.792 17.0838L114.052 17.8399C113.271 17.5244 112.42 17.3492 111.529 17.3492C110.637 17.3492 109.791 17.5244 109.01 17.8399L109.27 17.0888L109.265 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M67.6663 6.92327L62.1679 21.9212C62.0227 22.3168 61.6471 22.5772 61.2264 22.5772H58.8128C58.3921 22.5772 58.0166 22.3168 57.8713 21.9212L52.3729 6.92327H55.022C55.4476 6.92327 55.8282 7.1937 55.9684 7.59932L60.0396 19.3723L64.0908 7.59932C64.2311 7.1937 64.6117 6.92327 65.0373 6.92327H67.6663Z\" fill=\"#0D204F\"/>\n</svg>"

