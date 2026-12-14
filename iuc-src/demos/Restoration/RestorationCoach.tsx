// Restoration · Coach (scripted CSR call; illustrative). Standalone: paste into Framer as RestorationCoach.
// Avoca Coach player (v1): one Coach demo per industry as a Framer code component, built on the text player (v3).
// Same chrome: tag, Slab play / pause and next checkpoint, the timeline with checkpoints and a scrub square on hover,
// the end card. A scripted CSR call plays as a transcript on the left; Coach's scorecard fills in on the right
// (rubric items tick YES / NO as they happen, then the overall score counts up, then the coaching tip and recovery task).
// Standalone: its data is inlined below.
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
type CoachLine = { t: number; who: "R" | "U"; text: string }
type CoachData = { name: string; industry: string; tag: string; tagIcon: string; csr: string; company: string; miss: string;
  rubric: { id: string; label: string }[]; lead: number; ended: number; end: number; total: number; nodes: number[];
  lines: CoachLine[]; checks: { t: number; id: string; ok: boolean }[]; score: number; scoreT: number; outcome: string;
  tip: string; tipT: number; task: string; taskT: number }

const COACHES: Record<string, CoachData> = {"1":{"name":"Avoca-coach-restoration-no-insurance-question","industry":"Restoration","tag":"Coach","tagIcon":"headset","csr":"Danielle","company":"Ironwood Restoration","miss":"Dispatched the water crew without asking about insurance: no carrier, no policy, no claim number.","rubric":[{"id":"greet","label":"Greeted with company name"},{"id":"source","label":"Confirmed water is shut off"},{"id":"loss","label":"Asked what happened & where"},{"id":"insurance","label":"Asked insurance or self-pay"},{"id":"arrival","label":"Gave a specific arrival time"},{"id":"contact","label":"Confirmed callback number"}],"lead":0.6,"ended":45.71,"end":53.91,"total":57.51,"nodes":[0.9,3.86,24.9,30.68,46.61,48.51],"lines":[{"t":0.9,"who":"R","text":"Ironwood Restoration, this is Danielle. I'm sorry you're dealing with this. What happened?"},{"t":3.86,"who":"U","text":"Our washing machine hose burst overnight. Half the basement carpet is soaked."},{"t":6.67,"who":"R","text":"Oh no. Is the water shut off now, and is any of it near outlets or the panel?"},{"t":10.39,"who":"U","text":"My husband shut the valve. It's not near the panel, just carpet and some drywall."},{"t":13.65,"who":"R","text":"Okay, good. When did you notice it, and roughly how big an area?"},{"t":16.61,"who":"U","text":"Around six this morning. Maybe the whole back half of the basement."},{"t":19.42,"who":"R","text":"Is the drywall wet just along the bottom, or higher up?"},{"t":22.09,"who":"U","text":"Just the bottom few inches. It looks dark all along that wall."},{"t":24.9,"who":"R","text":"Got it. I'm **dispatching a crew** to pull the water out and set up drying equipment."},{"t":28.31,"who":"U","text":"Oh, thank goodness. How soon can they get here?"},{"t":30.68,"who":"R","text":"They'll be there **between 11 and 1 today**, and they'll call when they're on the way."},{"t":34.09,"who":"U","text":"Okay. That's a relief."},{"t":35.7,"who":"R","text":"Can I get your name, and is this the best number to reach you?"},{"t":38.81,"who":"U","text":"Erin Patel, and yes, this is my cell."},{"t":41.02,"who":"R","text":"Thanks, Erin. Until they get there, lift anything you can off the wet carpet."},{"t":44.14,"who":"U","text":"Will do. Thank you so much."}],"checks":[{"t":1.42,"id":"greet","ok":true},{"t":10.91,"id":"source","ok":true},{"t":22.61,"id":"loss","ok":true},{"t":25.42,"id":"insurance","ok":false},{"t":31.2,"id":"arrival","ok":true},{"t":39.34,"id":"contact","ok":true}],"score":76,"scoreT":46.61,"outcome":"Booked","tip":"Ask before you dispatch: 'Will this go through homeowner's insurance or self⁠-⁠pay? Who's your carrier?' Note it for the project manager.","tipT":48.51,"task":"Call Erin today to get her carrier and policy number before the crew arrives","taskT":50.91}}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 960
 * @framerIntrinsicHeight 540
 */
export default function RestorationCoach(props: Props) {
    const { industry = "1", layout = "auto", autoPlay = false, previewTime = 30, style } = props
    const D = COACHES[industry] || COACHES[Object.keys(COACHES)[0]]
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const csrLabel = "CSR: " + D.csr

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

    useEffect(() => {
        if (isCanvas) return
        ck.current = { playing: false, base: 0, start: 0 }
        setPlaying(false)
        setClock(0)
        if (autoPlay) play()
    }, [industry, isCanvas]) // eslint-disable-line react-hooks/exhaustive-deps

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

    const boldW = useBoldWidths(D, L.ln.fs)
    const pct = Math.max(0, Math.min(1, (t - D.lead) / (D.end - D.lead))) * 100
    const handle = hover || drag

    // transcript items: a system line, the call lines, the miss note under the line it follows, "Call ended"
    const items = useMemo(() => {
        const out: Item[] = [{ t: D.lead, kind: "sys", text: "Inbound call · " + D.company }]
        D.lines.forEach((l, i) => {
            out.push({ t: l.t, kind: "line", who: l.who, text: l.text, first: i === 0 || D.lines[i - 1].who !== l.who })
            for (const c of D.checks) if (!c.ok && c.t >= l.t && (i === D.lines.length - 1 || c.t < D.lines[i + 1].t)) out.push({ t: c.t, kind: "miss", text: D.miss, who: l.who })
        })
        out.push({ t: D.ended, kind: "sys", text: "Call ended" })
        return out
    }, [D])

    const S = L.sc
    const scoreK = t < D.scoreT ? -1 : clamp((t - D.scoreT) / 1.2)
    const scoreN = scoreK < 0 ? null : Math.round(D.score * (1 - Math.pow(1 - scoreK, 3)))

    return (
        <div ref={rootRef} style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", background: SAND, userSelect: "none" }}>
            <div
                style={{
                    position: "absolute", left: "50%", top: "50%", width: L.W, height: L.H, transformOrigin: "center",
                    transform: `translate(-50%, -50%) scale(${scale})`, fontFamily: FONT, fontWeight: 500, color: NAVY,
                }}
            >
                {/* transcript: newest at the bottom, older lines slide up and fade under the top edge */}
                <div
                    style={{
                        position: "absolute", left: L.tx.l, width: L.tx.w, top: L.tx.top, height: L.tx.bottom - L.tx.top, overflow: "hidden",
                        display: "flex", flexDirection: "column", justifyContent: "flex-end", fontWeight: 400,
                        maskImage: `linear-gradient(to bottom, transparent 0, #000 ${L.tx.fade}px)`, WebkitMaskImage: `linear-gradient(to bottom, transparent 0, #000 ${L.tx.fade}px)`,
                    }}
                >
                    {items.map((it, i) => {
                        if (t < it.t) return null
                        const k = ease(clamp((t - it.t) / 0.32))
                        return (
                            <div key={i} style={{ display: "grid", gridTemplateRows: `${k}fr`, flex: "none" }}>
                                <div style={{ minHeight: 0, overflow: "hidden" }}>
                                    {it.kind === "sys" ? (
                                        <div style={{ textAlign: "center", fontSize: L.ln.sys, color: MUTED, letterSpacing: 0.3, padding: `${L.ln.gap * 1.2}px 0 ${L.ln.gap * 0.4}px`, opacity: k }}>{it.text}</div>
                                    ) : it.kind === "miss" ? (
                                        <MissNote it={it} k={k} L={L} />
                                    ) : (
                                        <Line it={it} k={k} b={ease(clamp((t - it.t - BOLD_DELAY) / BOLD_RAMP))} bw={boldW} L={L} label={it.who === "R" ? csrLabel : "Caller"} />
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Coach scorecard */}
                <div style={{ position: "absolute", left: S.x, top: S.top, width: S.w, height: S.h, background: CARD, boxShadow: `${L.tag.sh}px ${L.tag.sh}px 0 ${NAVY}`, padding: S.pad, boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: S.hdr, flex: "none" }}>
                        <div>
                            <Head icon="clipboard-check" text="Rubric Grading" L={L} />
                            <div style={{ fontSize: S.sub, color: MUTED, fontWeight: 400, marginTop: 6 }}>{csrLabel} · {D.industry} inbound</div>
                        </div>
                        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: S.gap }}>
                            <Flash t={t} at={D.scoreT} color={BLUE} inset={-12} />
                            <div style={{ position: "relative", border: `2px solid ${NAVY}`, fontSize: S.sub, padding: "6px 14px", opacity: scoreK < 0 ? 0 : ease(clamp(scoreK * 3)) }}>{D.outcome}</div>
                            <div style={{ position: "relative", textAlign: "right" }}>
                                <div style={{ fontSize: S.sub, color: GRAY, whiteSpace: "nowrap" }}>Overall score</div>
                                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "flex-end", gap: 6, lineHeight: 1 }}>
                                    <span style={{ fontSize: S.score, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: scoreN === null ? "#C3BDB2" : NAVY }}>{scoreN === null ? "—" : scoreN}</span>
                                    <span style={{ fontSize: S.sub, color: GRAY }}>/ 100</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ height: 2, background: LINE, margin: `${S.gap}px 0`, flex: "none" }} />
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${S.cols}, 1fr)`, gridTemplateRows: `repeat(${Math.ceil(D.rubric.length / S.cols)}, ${S.row}px)`, gridAutoFlow: "column", columnGap: S.gap * 2, flex: "none" }}>
                        {D.rubric.map((r) => {
                            const c = D.checks.find((x) => x.id === r.id)!
                            const on = t >= c.t, k = on ? clamp((t - c.t) / 0.35) : 0
                            const pop = on ? 0.6 + 0.4 * backOut(k) : 1
                            return (
                                <div key={r.id} style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: S.gap }}>
                                    <div style={{ position: "absolute", inset: "2px -14px", background: c.ok ? BLUE : ORANGE, opacity: on ? (c.ok ? 0.12 : 0.16) * (1 - clamp((t - c.t) / 1.0)) + (c.ok ? 0 : 0.06) : 0 }} />
                                    <span style={{ position: "relative", fontSize: S.fs, fontWeight: 400, whiteSpace: "nowrap", color: on && !c.ok ? ORANGE : NAVY }}>{r.label}</span>
                                    <div style={{ position: "relative", width: S.box, height: S.box, flex: "none", boxSizing: "border-box", border: on ? "none" : `2px solid ${LINE}`, background: on ? (c.ok ? NAVY : ORANGE) : "transparent", color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop.toFixed(3)})` }}>
                                        {on && <Icon n={c.ok ? "s:check" : "s:xmark"} h={S.box * 0.55} />}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    <div style={{ height: 2, background: LINE, margin: `${S.gap}px 0`, flex: "none" }} />
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${S.cols}, 1fr)`, columnGap: S.gap * 2, rowGap: S.gap * 1.4, flex: 1, minHeight: 0, alignContent: "start" }}>
                        <Reveal t={t} at={D.tipT} L={L} head={<Head icon="lightbulb" text="Coaching tip" L={L} />}>
                            <div style={{ fontSize: S.tip, lineHeight: 1.3, fontWeight: 400, textWrap: "pretty" } as CSSProperties}>{D.tip}</div>
                        </Reveal>
                        <Reveal t={t} at={D.taskT} L={L} head={<Head icon="list-check" text="Recovery task" L={L} />}>
                            <div style={{ display: "flex", gap: S.gap, alignItems: "flex-start" }}>
                                <div style={{ width: S.tip * 0.95, height: S.tip * 0.95, flex: "none", border: `2px solid ${NAVY}`, boxSizing: "border-box", marginTop: S.tip * 0.18 }} />
                                <div style={{ fontSize: S.tip, lineHeight: 1.3, fontWeight: 400, textWrap: "pretty" } as CSSProperties}>{D.task}</div>
                            </div>
                        </Reveal>
                    </div>
                </div>

                {/* tag */}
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
    industry?: string
    layout?: "auto" | "desktop" | "mobile"
    autoPlay?: boolean
    endCard?: boolean
    previewTime?: number
    style?: CSSProperties
}

addPropertyControls(RestorationCoach, {
    layout: { type: ControlType.Enum, title: "Layout", options: ["auto", "desktop", "mobile"], optionTitles: ["Auto", "Desktop 16:9", "Mobile"], defaultValue: "auto" },
    autoPlay: { type: ControlType.Boolean, title: "Autoplay", defaultValue: false },
    endCard: { type: ControlType.Boolean, title: "End card", defaultValue: true },
    previewTime: { type: ControlType.Number, title: "Canvas frame", min: 0, max: 70, step: 0.5, unit: "s", defaultValue: 30 },
})

// ---------------------------------------------------------------------------------------------------------------
type Coach = (typeof COACHES)[string]
type Item = { t: number; kind: "sys" | "line" | "miss"; text: string; who?: string; first?: boolean }
type Lay = typeof DESKTOP
const SAND = "#EFE8DC", NAVY = "#0D204F", BLUE = "#0072CE", CREAM = "#F5F2ED", GRAY = "#A29D94", LINE = "#CDC6B9", TRACK = "#A9ABB4"
const ORANGE = "#F35920", CARD = "#F6F5F2"
// transcript: neutral call bubbles (white for the CSR, warm gray for the caller) in standard text colours
const CSR_BG = "#FFFFFF", CALLER_BG = "#E2DCD1", INK = "#000000", MUTED = "#8A8A8E"
const FONT = '"Instrument Sans", "Inter", system-ui, sans-serif'
const BTN: CSSProperties = { background: NAVY, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }
const RESET: CSSProperties = { border: "none", padding: 0, margin: 0, cursor: "pointer", font: "inherit", outline: "none" }

// stage layouts in design pixels (tag, buttons and timeline match the text player)
const DESKTOP = {
    W: 1920, H: 1080, side: 96,
    tag: { x: 64, y: 52, fs: 40, gap: 24, pad: "16px 46px 16px 16px", sh: 12, bw: 64, bh: 68, ic: 32 },
    tx: { l: 96, w: 900, top: 178, bottom: 846, fade: 110 },
    ln: { fs: 34, max: 780, pad: "18px 28px", radius: 28, gap: 16, label: 24, labelGap: 10, sys: 24, note: 24 },
    sc: { x: 1072, w: 752, top: 52, h: 794, pad: 40, hdr: 78, sub: 24, head: 26, score: 64, cols: 1, row: 48, fs: 30, box: 38, gap: 14, tip: 27 },
    btn: { y: 892, w: 72, h: 77, ic: 36 },
    prog: 1000, knob: { w: 40, h: 42, ic: 18 }, logo: 520,
}
const MOBILE: Lay = {
    W: 1080, H: 1280, side: 52,
    tag: { x: 52, y: 52, fs: 34, gap: 20, pad: "14px 36px 14px 14px", sh: 10, bw: 56, bh: 60, ic: 28 },
    tx: { l: 52, w: 976, top: 150, bottom: 556, fade: 90 },
    ln: { fs: 32, max: 820, pad: "16px 26px", radius: 26, gap: 12, label: 22, labelGap: 8, sys: 22, note: 22 },
    sc: { x: 52, w: 966, top: 578, h: 512, pad: 30, hdr: 74, sub: 22, head: 24, score: 58, cols: 2, row: 52, fs: 26, box: 36, gap: 12, tip: 24 },
    btn: { y: 1116, w: 64, h: 68, ic: 32 },
    prog: 1218, knob: { w: 40, h: 42, ic: 18 }, logo: 440,
}

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => x * x * (3 - 2 * x)
const backOut = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2)

function Head({ icon, text, L }: { icon: string; text: string; L: Lay }) {
    return (
        <div style={{ fontSize: L.sc.head, color: GRAY, display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
            <Icon n={"s:" + icon} h={L.sc.head * 0.95} />
            <span>{text}</span>
        </div>
    )
}

// a short blue (or orange) wash that fades out over a second after `at`
function Flash({ t, at, color, inset = 0 }: { t: number; at: number; color: string; inset?: number }) {
    const o = t >= at ? 0.12 * (1 - clamp((t - at) / 1.0)) : 0
    return <div style={{ position: "absolute", inset, background: color, opacity: o, pointerEvents: "none" }} />
}

// coaching tip / recovery task: header always there, body eases in at `at` with a short flash
function Reveal({ t, at, L, head, children }: { t: number; at: number; L: Lay; head: JSX.Element; children: JSX.Element }) {
    const k = t >= at ? ease(clamp((t - at) / 0.4)) : 0
    return (
        <div style={{ position: "relative" }}>
            <Flash t={t} at={at} color={BLUE} inset={-10} />
            <div style={{ position: "relative" }}>{head}</div>
            <div style={{ position: "relative", marginTop: L.sc.gap * 0.7 }}>
                {t < at && <div style={{ position: "absolute", fontSize: L.sc.tip, color: "#C3BDB2" }}>—</div>}
                <div style={{ opacity: k, transform: `translateY(${((1 - k) * 10).toFixed(1)}px)` }}>{children}</div>
            </div>
        </div>
    )
}

function Line({ it, k, b, bw, L, label }: { it: Item; k: number; b: number; bw: BoldWidths; L: Lay; label: string }) {
    const c = it.who === "U"
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: c ? "flex-end" : "flex-start", paddingTop: it.first ? L.ln.gap * 1.5 : L.ln.gap }}>
            {it.first && <div style={{ fontSize: L.ln.label, color: MUTED, letterSpacing: 0.3, margin: `0 ${L.ln.radius * 0.6}px ${L.ln.labelGap}px` }}>{label}</div>}
            <div
                style={{
                    background: c ? CALLER_BG : CSR_BG, color: INK, borderRadius: L.ln.radius, padding: L.ln.pad, fontSize: L.ln.fs, lineHeight: 1.3, letterSpacing: LS, maxWidth: L.ln.max,
                    opacity: k, transform: `translateY(${((1 - k) * 18).toFixed(1)}px) scale(${(0.96 + 0.04 * k).toFixed(3)})`, transformOrigin: c ? "right bottom" : "left bottom", textWrap: "pretty",
                } as CSSProperties}
            >
                {rich(it.text, b, bw)}
            </div>
        </div>
    )
}

// Coach's note under the line where the CSR missed a rubric item
function MissNote({ it, k, L }: { it: Item; k: number; L: Lay }) {
    const c = it.who === "U"
    return (
        <div style={{ display: "flex", justifyContent: c ? "flex-end" : "flex-start", paddingTop: L.ln.gap * 0.7 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", maxWidth: L.ln.max, padding: `0 ${L.ln.radius * 0.6}px`, fontSize: L.ln.note, lineHeight: 1.3, color: ORANGE, opacity: k }}>
                <div style={{ width: L.ln.note * 1.1, height: L.ln.note * 1.1, background: ORANGE, color: CREAM, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", marginTop: 1 }}>
                    <Icon n="s:xmark" h={L.ln.note * 0.65} />
                </div>
                <span>{it.text}</span>
            </div>
        </div>
    )
}

// **bold** spans inside a line: Regular when the line lands, then they ease to SemiBold (b goes 0 → 1)
const BOLD_DELAY = 0.55 // seconds after the line lands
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
function useBoldWidths(D: Coach, fs: number): BoldWidths {
    const [widths, setWidths] = useState<BoldWidths>({})
    useEffect(() => {
        let live = true
        const measure = () => {
            if (!live) return
            const el = document.createElement("span")
            Object.assign(el.style, { position: "absolute", left: "-99999px", top: "0", whiteSpace: "pre", visibility: "hidden", fontFamily: FONT, fontSize: fs + "px" })
            document.body.appendChild(el)
            const out: BoldWidths = {}
            for (const line of D.lines)
                for (const [, s] of line.text.matchAll(/\*\*(.+?)\*\*/g)) {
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
const ICONS: Record<string, { vb: string; d: string }> = {"sl:play":{"vb":"0 0 504 540","d":"M72 90c0-25.6 13.6-49.2 35.7-62.2s49.4-13.1 71.6-.6l288 162C490 202 504 226 504 252l0 36c0 26-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450L72 90zm53.8 355.1c11 6.5 24.7 6.6 35.8 .3l288-162C461 277 468 265 468 252s-7-25-18.4-31.4l-288-162c-11.1-6.3-24.8-6.2-35.8 .3S108 77.2 108 90l0 324c0 12.8 6.8 24.6 17.8 31.1z"},"slp:play":{"vb":"0 0 504 540","d":"M107.7 63.8c22.1-12.9 49.4-13.1 71.6-.6l288 162C490 238 504 262 504 288s-14 50-36.7 62.8l-288 162c-22.3 12.5-49.6 12.3-71.6-.6S72 475.6 72 450l0-324c0-25.6 13.6-49.2 35.7-62.2zm54 30.8c-11.1-6.3-24.8-6.2-35.8 .3S108 113.2 108 126l0 324c0 12.8 6.8 24.6 17.8 31.1s24.7 6.6 35.8 .3l288-162C461 313 468 301 468 288s-7-25-18.4-31.4l-288-162z"},"sl:pause":{"vb":"0 0 432 540","d":"M72 36C32.2 36 0 68.2 0 108L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72L72 36zM36 396l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36zM306 36c-39.8 0-72 32.2-72 72l0 324c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-324c0-39.8-32.2-72-72-72l-54 0zm90 72l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36z"},"slp:pause":{"vb":"0 0 432 540","d":"M72 72C32.2 72 0 104.2 0 144L0 432c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72L72 72zM36 144c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288zM306 72c-39.8 0-72 32.2-72 72l0 288c0 39.8 32.2 72 72 72l54 0c39.8 0 72-32.2 72-72l0-288c0-39.8-32.2-72-72-72l-54 0zm-36 72c0-19.9 16.1-36 36-36l54 0c19.9 0 36 16.1 36 36l0 288c0 19.9-16.1 36-36 36l-54 0c-19.9 0-36-16.1-36-36l0-288z"},"sl:forward":{"vb":"0 0 576 540","d":"M288 189L151.2 86.4c-21.8-16.4-51-19-75.4-6.8S36 116.7 36 144l0 252c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8L288 351 288 396c0 27.3 15.4 52.2 39.8 64.4s53.6 9.6 75.4-6.8l144-108C565.3 332 576 310.7 576 288l0-36c0-22.7-10.7-44-28.8-57.6l-144-108c-21.8-16.4-51-19-75.4-6.8S288 116.7 288 144l0 45zM129.6 115.2l144 108C282.7 230 288 240.7 288 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S72 373.6 72 360l0-216c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4zM324 144c0-13.6 7.7-26.1 19.9-32.2s26.8-4.8 37.7 3.4l144 108C534.7 230 540 240.7 540 252s-5.3 22-14.4 28.8l-144 108c-10.9 8.2-25.5 9.5-37.7 3.4S324 373.6 324 360l0-216z"},"slp:forward":{"vb":"0 0 576 540","d":"M151.2 453.6c-21.8 16.4-51 19-75.4 6.8S36 423.3 36 396l0-216c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8L288 225 288 180c0-27.3 15.4-52.2 39.8-64.4s53.6-9.6 75.4 6.8l144 108C565.3 244 576 265.3 576 288s-10.7 44-28.8 57.6l-144 108c-21.8 16.4-51 19-75.4 6.8S288 423.3 288 396l0-45-136.8 102.6zM324 396c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C534.7 310 540 299.3 540 288s-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S324 166.4 324 180l0 216zM288 288c0-11.3-5.3-22-14.4-28.8l-144-108c-10.9-8.2-25.5-9.5-37.7-3.4S72 166.4 72 180l0 216c0 13.6 7.7 26.1 19.9 32.2s26.8 4.8 37.7-3.4l144-108C282.7 310 288 299.3 288 288z"},"s:calendar":{"vb":"0 0 448 512","d":"M144 0l0 64 160 0 0-64 48 0 0 64 96 0 0 416-448 0 0-416 96 0 0-64 48 0zm0 112l-96 0 0 64 352 0 0-64-256 0zM48 224l0 208 352 0 0-208-352 0z"},"s:circle":{"vb":"0 0 512 512","d":"M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"},"s:clipboard":{"vb":"0 0 384 512","d":"M80 144l0-64-32 0 0 384 288 0 0-384-32 0 0 64-224 0zM80 32l0-32 224 0 0 32 80 0 0 480-384 0 0-480 80 0zM256 48l-128 0 0 48 128 0 0-48z"},"s:location-dot":{"vb":"0 0 384 512","d":"M48 188.6c0 28.1 9.1 61 25.6 96.5 16.3 35.1 38.4 70.1 61.3 101.5 20.3 28 40.8 52.5 57.2 71.1 16.4-18.6 36.8-43.1 57.2-71.1 22.9-31.4 45-66.4 61.3-101.5 16.4-35.5 25.6-68.4 25.6-96.5 0-76.8-63.7-140.6-144-140.6S48 111.7 48 188.6zm336 0c0 111.2-104.3 242.8-159.1 304.4-10.2 11.5-18.7 20.5-24.5 26.5-5.3 5.5-8.4 8.5-8.4 8.5s-3-3-8.4-8.5C177.8 513.5 169.3 504.4 159.1 493 104.3 431.4 0 299.8 0 188.6 0 84.4 86 0 192 0S384 84.4 384 188.6zM224 192a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm-112 0a80 80 0 1 1 160 0 80 80 0 1 1 -160 0z"},"s:tag":{"vb":"0 0 576 512","d":"M72.4 16l-24 0 0 257.9 7 7 224 224 17 17 17-17 224-224 17-17-17-17-224-224-7-7-233.9 0zm24 238.1l0-190.1 190.1 0 200 200-190.1 190.1-200-200zm80-78.1a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"},"s:triangle-exclamation":{"vb":"0 0 576 512","d":"M315.4 33.9L533.7 432 560 480 16 480 42.3 432 260.6 33.9 288-16 315.4 33.9zM97.1 432L478.9 432 288 83.8 97.1 432zM316 396l-56 0 0-56 56 0 0 56zm-8.8-84l-38.4 0-12.8-120 64 0-12.8 120z"},"s:user":{"vb":"0 0 448 512","d":"M144 128a80 80 0 1 1 160 0 80 80 0 1 1 -160 0zM50.2 512l49.2-160 249.1 0 49.2 160 50.2 0-64-208-320 0-64 208 50.2 0zM224 256a128 128 0 1 0 0-256 128 128 0 1 0 0 256z"},"s:wrench":{"vb":"0 0 576 512","d":"M544 160.4c.1 2.5 .2 5 .2 7.6 0 92.8-75.2 168-168 168-16.6 0-32.7-2.4-47.9-6.9-283 283-175.2 175.2-216.1 216.1-.9-.9-33-33-96.2-96.2L-1 432c7.5-7.5 26.4-26.4 56.6-56.6L215.1 215.9c-4.5-15.2-6.9-31.3-6.9-47.9 0-92.8 75.2-168 168-168 .3 0 .5 0 .8 0 26.8 .1 52.2 6.5 74.7 17.9l1.2 .6c9.3 4.8 18 10.3 26.2 16.7-5.4 5.4-37 37-94.8 94.8l0 30.1 30.1 0c57.9-57.9 89.5-89.5 94.8-94.8 6.3 8.2 11.9 16.9 16.7 26.2l.6 1.2c10.4 20.6 16.6 43.6 17.7 67.9zM256.1 168c0 16 3.1 31.3 8.8 45.2l6 14.8-11.3 11.3-170.2 170.2-22.6 22.6 45.3 45.3 22.6-22.6 170.2-170.2 11.3-11.3 14.8 6c13.9 5.7 29.2 8.8 45.2 8.8 66.3 0 120-53.7 120-120 0-6.9-.6-13.7-1.7-20.3l-53.3 53.3-7 7-97.9 0 0-97.9 7-7 53.3-53.3c-6.6-1.1-13.4-1.7-20.3-1.7-66.3 0-120 53.7-120 120z"},"s:check":{"vb":"0 0 512 512","d":"M489.9 82.5l-14 19.5-264 368-16.5 23-20-20-136-136-17-17 33.9-33.9 17 17 116 116 247.5-345 14-19.5 39 28z"},"s:clipboard-check":{"vb":"0 0 384 512","d":"M304 32l80 0 0 480-384 0 0-480 80 0 0-32 224 0 0 32zM48 464l288 0 0-384-32 0 0 64-224 0 0-64-32 0 0 384zM281.7 248.8l-14.1 19.4c-60.6 83.4-91.6 126-92.9 127.8-10.6-10.9-29.2-30.2-55.8-57.7l-16.7-17.3 34.5-33.4c11.2 11.6 22.1 22.9 32.8 33.9l59.3-81.6 14.1-19.4 38.8 28.3zM128 96l128 0 0-48-128 0 0 48z"},"s:headset":{"vb":"0 0 448 512","d":"M50.9 192C66 110.1 137.7 48 224 48s158.1 62.1 173.1 144l-109.1 0 0 192 64 0c17.5 0 33.9-4.7 48-12.8l0 92.9-112-.1 0 0c0-26.5-21.5-48-48-48l-32 0c-26.5 0-48 21.5-48 48l0 48c116 0 84 0 264 .1l24 0 0-288.1C448 100.3 347.7 0 224 0S0 100.3 0 224l0 64c0 53 43 96 96 96l64 0 0-192-109.1 0zM400 240l0 48c0 26.5-21.5 48-48 48l-16 0 0-96 64 0zM48 240l64 0 0 96-16 0c-26.5 0-48-21.5-48-48l0-48z"},"s:lightbulb":{"vb":"0 0 384 512","d":"M240 330.6l0 53.4-96 0 0-53.4-24-13.9c-43.2-25-72-71.5-72-124.8 0-79.5 64.5-144 144-144s144 64.5 144 144c0 53.2-28.9 99.8-72 124.8l-24 13.9zm48 27.7c57.4-33.2 96-95.2 96-166.3 0-106-86-192-192-192S0 86 0 192c0 71.1 38.6 133.1 96 166.3l0 153.7 192 0 0-153.7zM144 192c0-26.5 21.5-48 48-48l0-48c-53 0-96 43-96 96l48 0z"},"s:list-check":{"vb":"0 0 576 512","d":"M172.1 69.8l13.8-19.7-39.3-27.5c-4.9 7-22.7 32.4-53.4 76.2-13.6-13.6-25.9-25.9-36.7-36.7l-33.9 33.9 57 57 20.2 20.2c4.3-6.2 28.5-40.7 72.4-103.4zm0 160l13.8-19.7-39.3-27.5c-4.9 7-22.7 32.4-53.4 76.2-13.6-13.6-25.9-25.9-36.7-36.7L22.5 256c7.5 7.5 26.5 26.5 57 57l20.2 20.2c4.3-6.2 28.5-40.7 72.4-103.4zM224.5 72l0 48 320 0 0-48-320 0zm0 160l0 48 320 0 0-48-320 0zm-32 160l0 48 352 0 0-48-352 0zm-64 24a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"},"s:phone":{"vb":"0 0 576 512","d":"M220.6 195l51.8-51-96-160-144 80 0 16c0 238.6 193.4 432 432 432l16 0 80-144-160-96-51 51.8C290.2 301 243.4 254.2 220.6 195zM408.1 332.6l87.8 52.7-43.6 78.5C249.9 457.5 86.9 294.6 80.6 92.1l78.5-43.6 52.7 87.8c-17 16.8-32.8 32.3-47.3 46.6l11.3 29.4c27.7 71.9 84.5 128.6 156.3 156.3l29.4 11.3c14.3-14.5 29.8-30.3 46.6-47.3z"},"s:square":{"vb":"0 0 448 512","d":"M400 80l0 352-352 0 0-352 352 0zM48 32l-48 0 0 448 448 0 0-448-400 0z"},"s:xmark":{"vb":"0 0 448 512","d":"M39.5 105l-17-17 33.9-33.9 17 17 151 151 151-151 17-17 33.9 33.9-17 17-151 151 151 151 17 17-33.9 33.9-17-17-151-151-151 151-17 17-33.9-33.9 17-17 151-151-151-151z"}}

const LOGO_SVG = "<svg viewBox=\"0 0 119 30\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M15.6432 7.27325L15.4479 7.25825C11.3215 7.07296 7.21526 6.38192 3.24418 5.20512C4.70642 6.86265 8.86279 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0114 15.6261C23.1697 12.2309 25.7286 9.09104 28.6531 6.30177C25.964 6.80253 20.4255 7.65885 15.6482 7.27325H15.6432Z\" fill=\"#0D204F\"/>\n<path d=\"M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1488 28.9215C16.5594 29.8078 17.7262 30.1033 18.4974 29.4273C20.0698 28.0602 21.6371 26.6931 23.2096 25.321C23.6452 24.9404 23.8255 24.3495 23.6753 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z\" fill=\"#0D204F\"/>\n<path d=\"M1.33123 4.9248C0.499954 5.02495 -0.146023 5.81617 0.0292452 6.71254C0.429858 8.75567 0.830448 10.8038 1.22605 12.8469C1.33622 13.4128 1.7619 13.8685 2.31775 14.0137C4.67636 14.6447 7.03996 15.2757 9.39857 15.9066C7.04496 11.545 3.43445 7.30846 2.30773 6.02649L1.33123 4.91982V4.9248Z\" fill=\"#0D204F\"/>\n<path d=\"M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9924 1.11407 23.0243 0.438031C22.4785 0.252747 21.8726 0.392947 21.467 0.798568C19.7243 2.54624 17.9766 4.28892 16.234 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z\" fill=\"#0D204F\"/>\n<path d=\"M41.1007 22.5822C41.7317 20.9046 43.3491 19.7028 45.2471 19.7028C47.145 19.7028 48.7624 20.9046 49.3934 22.5822H52.7185L47.3252 7.56924C47.18 7.17363 46.8044 6.90822 46.3838 6.90822H44.1353C43.7147 6.90822 43.3341 7.17363 43.1939 7.56924L37.8007 22.5822H41.1007ZM42.9836 17.0838L45.2471 10.5338L47.165 16.0773L47.7709 17.8399C46.9897 17.5244 46.1384 17.3492 45.2471 17.3492C44.3557 17.3492 43.5094 17.5244 42.7282 17.8399L42.9886 17.0888L42.9836 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M72.9596 21.706C71.7327 21.0199 70.7612 20.0634 70.0452 18.8466C69.3291 17.6297 68.9685 16.2476 68.9685 14.7102C68.9685 13.1729 69.3291 11.8158 70.0452 10.594C70.7612 9.37709 71.7327 8.42062 72.9596 7.73457C74.1865 7.04852 75.5335 6.70299 76.9958 6.70299C78.458 6.70299 79.8251 7.04852 81.042 7.73457C82.2589 8.42062 83.2253 9.37709 83.9364 10.594C84.6475 11.8108 85.003 13.1829 85.003 14.7102C85.003 16.2376 84.6475 17.6297 83.9364 18.8466C83.2253 20.0634 82.2589 21.0199 81.032 21.706C79.8051 22.392 78.458 22.7375 76.9958 22.7375C75.5335 22.7375 74.1865 22.392 72.9596 21.706ZM79.4846 19.2923C80.2007 18.8666 80.7616 18.2557 81.1672 17.4645C81.5728 16.6732 81.7731 15.7519 81.7731 14.7053C81.7731 13.6587 81.5728 12.7422 81.1672 11.956C80.7616 11.1698 80.2007 10.5689 79.4846 10.1483C78.7685 9.72762 77.9372 9.52231 76.9958 9.52231C76.0543 9.52231 75.218 9.73263 74.4969 10.1483C73.7758 10.5639 73.205 11.1698 72.8044 11.956C72.3987 12.7422 72.1984 13.6587 72.1984 14.7053C72.1984 15.7519 72.3987 16.6732 72.8044 17.4645C73.21 18.2557 73.7708 18.8666 74.4969 19.2923C75.2231 19.7179 76.0543 19.9332 76.9958 19.9332C77.9372 19.9332 78.7685 19.7179 79.4846 19.2923Z\" fill=\"#0D204F\"/>\n<path d=\"M87.8425 10.5888C88.5385 9.37193 89.4849 8.42047 90.6918 7.73943C91.8936 7.05838 93.2457 6.71787 94.738 6.71787C96.4857 6.71787 98.018 7.16856 99.335 8.06494C100.652 8.96131 101.568 10.2032 102.094 11.7906H99.5854C98.9795 11.7906 98.3986 11.5302 98.033 11.0495C97.7376 10.6589 97.382 10.3484 96.9714 10.108C96.3204 9.73247 95.5693 9.54719 94.718 9.54719C93.8066 9.54719 92.9953 9.75752 92.2842 10.1882C91.5732 10.6138 91.0223 11.2147 90.6267 11.9959C90.2311 12.7771 90.0308 13.6835 90.0308 14.7301C90.0308 15.7767 90.2311 16.6731 90.6267 17.4543C91.0223 18.2355 91.5782 18.8464 92.2842 19.2721C92.9903 19.6977 93.8066 19.9131 94.718 19.9131C95.5693 19.9131 96.3204 19.7228 96.9714 19.3422C97.382 19.1018 97.7376 18.7863 98.033 18.3958C98.3986 17.915 98.9845 17.6496 99.5904 17.6496H102.099C101.573 19.252 100.662 20.4939 99.35 21.3853C98.043 22.2767 96.5057 22.7224 94.738 22.7224C93.2407 22.7224 91.8936 22.3818 90.6918 21.7008C89.4899 21.0198 88.5385 20.0733 87.8425 18.8615C87.1464 17.6496 86.8009 16.2725 86.8009 14.7351C86.8009 13.1978 87.1464 11.8157 87.8425 10.5988V10.5888Z\" fill=\"#0D204F\"/>\n<path d=\"M107.382 22.5822C108.013 20.9046 109.631 19.7028 111.529 19.7028C113.426 19.7028 115.044 20.9046 115.675 22.5822H119L113.607 7.56924C113.461 7.17363 113.086 6.90822 112.665 6.90822H110.417C109.996 6.90822 109.616 7.17363 109.475 7.56924L104.082 22.5822H107.382ZM109.265 17.0838L111.529 10.5338L113.446 16.0773L113.792 17.0838L114.052 17.8399C113.271 17.5244 112.42 17.3492 111.529 17.3492C110.637 17.3492 109.791 17.5244 109.01 17.8399L109.27 17.0888L109.265 17.0838Z\" fill=\"#0D204F\"/>\n<path d=\"M67.6663 6.92327L62.1679 21.9212C62.0227 22.3168 61.6471 22.5772 61.2264 22.5772H58.8128C58.3921 22.5772 58.0166 22.3168 57.8713 21.9212L52.3729 6.92327H55.022C55.4476 6.92327 55.8282 7.1937 55.9684 7.59932L60.0396 19.3723L64.0908 7.59932C64.2311 7.1937 64.6117 6.92327 65.0373 6.92327H67.6663Z\" fill=\"#0D204F\"/>\n</svg>"

