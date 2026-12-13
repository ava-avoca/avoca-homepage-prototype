// Stand-in for the "framer" package: Ava's components only use it for Framer's property panel and canvas detection.
export const addPropertyControls = (..._a: unknown[]) => {}
export const ControlType = new Proxy({}, { get: (_t, k) => String(k) }) as Record<string, string>
export const RenderTarget = { canvas: "canvas", preview: "preview", current: () => "preview" }
