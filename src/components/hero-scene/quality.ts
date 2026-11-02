import { createContext, useContext } from "react";

/**
 * How much the hero scene asks of the device. The scene, composition and motion are the same at every
 * level; lower levels drop the costly finishing touches (floor reflection, real-time shadow maps, bloom,
 * retina resolution) that a weak GPU pays for on every frame.
 *
 * "still" is for software rendering, where even the lowest level cannot animate smoothly: the scene is
 * drawn once, settled, like the reduced-motion version.
 */
export type Quality = "high" | "medium" | "low" | "still";

export type QualitySettings = {
  /** Upper bound for the device pixel ratio. */
  dpr: number;
  /** Shadow map size for the key light; 0 turns real-time shadows off (contact shadows still ground the scene). */
  shadowMapSize: number;
  /** Mirror-like floor; otherwise a plain glossy floor. */
  reflector: { resolution: number; blur: [number, number] } | null;
  contactShadowResolution: number;
  bloom: boolean;
  multisampling: number;
  /** Clearcoat on the walls, pedestal and planters (the helix and balls always keep it). */
  clearcoat: boolean;
  /** Download and show the potted plants. */
  plants: boolean;
};

export const QUALITY: Record<Quality, QualitySettings> = {
  high: {
    dpr: 2,
    shadowMapSize: 2048,
    reflector: { resolution: 512, blur: [400, 120] },
    contactShadowResolution: 1024,
    bloom: true,
    multisampling: 4,
    clearcoat: true,
    plants: true,
  },
  medium: {
    dpr: 1.25,
    shadowMapSize: 1024,
    reflector: { resolution: 256, blur: [200, 60] },
    contactShadowResolution: 512,
    bloom: true,
    multisampling: 2,
    clearcoat: true,
    plants: true,
  },
  low: {
    dpr: 1,
    shadowMapSize: 0,
    reflector: null,
    contactShadowResolution: 256,
    bloom: false,
    multisampling: 2,
    clearcoat: false,
    plants: true,
  },
  still: {
    dpr: 1,
    shadowMapSize: 0,
    reflector: null,
    contactShadowResolution: 256,
    bloom: false,
    multisampling: 2,
    clearcoat: false,
    plants: false,
  },
};

const STEP_DOWN: Record<Quality, Quality> = { high: "medium", medium: "low", low: "low", still: "still" };
export const lowerQuality = (q: Quality) => STEP_DOWN[q];

export const QualityContext = createContext<QualitySettings>(QUALITY.high);
export const useQuality = () => useContext(QualityContext);

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/** The GPU's name, e.g. "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 ...)", or null without WebGL. */
function gpuName(): string | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  if (!gl) return null;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return name;
}

/**
 * A first guess from what the browser reveals about the device, before a single frame is drawn. The
 * scene then measures its real frame rate and steps down further if needed.
 * Returns null when WebGL is unavailable.
 */
export function detectQuality(): { quality: Quality; slowNetwork: boolean } | null {
  const nav = navigator as NavigatorHints;
  const connection = nav.connection;
  const slowNetwork = Boolean(connection?.saveData) || /(^|-)2g|3g/.test(connection?.effectiveType ?? "");

  const override = new URLSearchParams(location.search).get("hero-quality");
  if (override && override in QUALITY) return { quality: override as Quality, slowNetwork };

  const gpu = gpuName();
  if (gpu === null) return null;
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return { quality: "still", slowNetwork };

  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const weakDevice = cores <= 4 || memory <= 4;
  // Older Intel "HD Graphics" (not UHD) and older phone GPUs are the weakest; other integrated graphics
  // (Intel UHD/Iris, AMD's integrated Radeon) manage the medium level. Everything else starts high.
  const oldIntegrated = /\bhd graphics|mali-[t4]|adreno.*\b[1-5]\d{2}\b|powervr|videocore/i.test(gpu);
  const integrated = /intel|radeon\(tm\) graphics|radeon graphics|vega \d/i.test(gpu);

  let quality: Quality = "high";
  if (oldIntegrated) quality = "low";
  else if (integrated) quality = weakDevice ? "low" : "medium";
  else if (weakDevice) quality = "medium";
  return { quality, slowNetwork };
}
