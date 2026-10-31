"use client";

import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp01, type SceneMotion } from "./motion";
import { RAMP, rampAt } from "./world";

const TAU = Math.PI * 2;

/**
 * App features carried by the balls as an icon (24x24 stroke path) and a one-word name. The balls are ambient: the
 * headline is the one message that changes, so the features are hinted at, never spelled out.
 */
const FEATURES = [
  { name: "Records", icon: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h4" },
  { name: "Vitals", icon: "M3 12h4l2.5-6 5 12 2.5-6h4" },
  { name: "Insights", icon: "M4 4v16h16 M8 15l3.5-4 3 3L20 7" },
  { name: "Meds", icon: "M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z M8.5 8.5l7 7" },
  { name: "Alerts", icon: "M12 21s7.5-3.6 7.5-9.5V5.5L12 3 4.5 5.5v6C4.5 17.4 12 21 12 21z M9 12l2 2 4-4" },
  { name: "Nutrition", icon: "M11 20a7 7 0 0 1-7-7c0-6 5-9 16-10-1 11-4 17-9 17z M4.5 20c3-5 6.5-8 10.5-10" },
  {
    name: "Family",
    icon: "M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M21 20v-1.5a4 4 0 0 0-3-3.8 M15.5 4.2a3.5 3.5 0 0 1 0 6.6",
  },
  { name: "Doctors", icon: "M6 3v5a4.5 4.5 0 0 0 9 0V3 M10.5 12.5V15a4.5 4.5 0 0 0 9 0v-2 M19.5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
];
const COLORS = ["#7545ed", "#1d1a2e"];

const BALL = { radius: 0.36, track: (RAMP.inner + RAMP.outer) / 2 };
const COUNT = FEATURES.length;
/** Seconds for a ball to roll the whole ramp, top to bottom. */
const LOOP = 30;
/** The balls roll in once the ramp has finished drawing itself. */
const ENTRANCE = RAMP.revealStart + RAMP.revealDuration;
const PATH_LENGTH = Math.hypot(RAMP.turns * TAU * BALL.track, RAMP.y1 - RAMP.y0);

const smooth = (t: number) => t * t * (3 - 2 * t);

/** The badge on the front of a ball: the feature icon with its name underneath, in white. */
function drawBadge(canvas: HTMLCanvasElement, icon: string, name: string) {
  const size = canvas.width;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  // Icon: 24 units drawn 120px wide, sitting above the centre.
  ctx.translate(size / 2 - 60, size / 2 - 110);
  ctx.scale(120 / 24, 120 / 24);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(icon));
  ctx.restore();

  // Name: small tracked caps in the page font, shrunk if needed to stay inside the ball.
  const family = getComputedStyle(document.body).fontFamily;
  const label = name.toUpperCase();
  let px = 32;
  ctx.letterSpacing = "2px";
  ctx.font = `700 ${px}px ${family}`;
  const maxWidth = size * 0.6;
  const width = ctx.measureText(label).width;
  if (width > maxWidth) {
    px = Math.floor((px * maxWidth) / width);
    ctx.font = `700 ${px}px ${family}`;
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, size / 2, size / 2 + 44);
}

function createBadgeTexture(icon: string, name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  drawBadge(canvas, icon, name);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  // The page font may still be loading; redraw once it is ready.
  document.fonts.ready.then(() => {
    drawBadge(canvas, icon, name);
    texture.needsUpdate = true;
  });
  return texture;
}

export function FeatureBalls({ motion }: { motion: React.RefObject<SceneMotion> }) {
  const textures = useMemo(() => FEATURES.map((f) => createBadgeTexture(f.icon, f.name)), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  const balls = useRef<(THREE.Group | null)[]>([]);
  const spheres = useRef<(THREE.Mesh | null)[]>([]);
  const clock = useRef(0);
  const scratch = useMemo(() => ({ axis: new THREE.Vector3() }), []);

  useFrame((state, delta) => {
    const reduced = motion.current.reducedMotion;
    const entrance = reduced ? 1 : smooth(clamp01((state.clock.elapsedTime - ENTRANCE) / 1.2));
    if (!reduced && entrance > 0) clock.current += Math.min(delta, 0.1);
    const progress = clock.current / LOOP;

    for (let i = 0; i < COUNT; i++) {
      const ball = balls.current[i];
      const sphere = spheres.current[i];
      if (!ball || !sphere) continue;
      // Balls roll down the ramp; each one re-enters at the top after leaving at the bottom.
      const s = 1 - ((progress + i / COUNT) % 1);
      const { angle, y } = rampAt(s);
      ball.position.set(Math.cos(angle) * BALL.track, y + BALL.radius, Math.sin(angle) * BALL.track);
      ball.scale.setScalar(Math.max(1e-3, smooth(clamp01(s / 0.04)) * smooth(clamp01((1 - s) / 0.04)) * entrance));
      // Roll about the horizontal axis across the direction of travel.
      scratch.axis.set(Math.cos(angle), 0, Math.sin(angle));
      sphere.quaternion.setFromAxisAngle(scratch.axis, (s * PATH_LENGTH) / BALL.radius);
    }
  });

  return (
    <group>
      {FEATURES.map((f, i) => (
        <group key={f.name} ref={(el) => void (balls.current[i] = el)} scale={0.001}>
          <mesh ref={(el) => void (spheres.current[i] = el)} castShadow>
            <sphereGeometry args={[BALL.radius, 48, 32]} />
            <meshPhysicalMaterial
              color={COLORS[i % COLORS.length]}
              roughness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.06}
              envMapIntensity={1.1}
            />
          </mesh>
          {/* The badge always faces the camera, as if printed on the front of the ball. */}
          <Billboard>
            <mesh position-z={BALL.radius + 0.004}>
              <planeGeometry args={[BALL.radius * 1.75, BALL.radius * 1.75]} />
              <meshBasicMaterial map={textures[i]} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          </Billboard>
        </group>
      ))}
    </group>
  );
}
