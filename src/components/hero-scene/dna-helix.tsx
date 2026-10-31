"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createGlowInstanceMaterial, createSweepMaterial } from "./materials";
import { clamp01, easeInOutCubic, easeOutBack, type SceneMotion } from "./motion";

export const HELIX = {
  radius: 1.35,
  height: 12.5,
  turns: 1.9,
  tube: 0.5,
  rungs: 17,
} as const;

const TUBULAR_SEGMENTS = 560;
const RADIAL_SEGMENTS = 40;
const REVEAL_START = 0.2;
const REVEAL_DURATION = 2.6;
const SECONDS_PER_TURN = 11;
const TAU = Math.PI * 2;

const RUNG_GLOW = new THREE.Color("#eaffb0");

class HelixCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private readonly phase: number) {
    super();
  }

  override getPoint(t: number, target = new THREE.Vector3()) {
    const angle = t * HELIX.turns * TAU + this.phase;
    return target.set(
      Math.cos(angle) * HELIX.radius,
      (t - 0.5) * HELIX.height,
      Math.sin(angle) * HELIX.radius,
    );
  }
}

type Rung = { t: number; mid: THREE.Vector3; quaternion: THREE.Quaternion };
type Pulse = { origin: number; start: number };

export function DnaHelix({ motion }: { motion: React.RefObject<SceneMotion> }) {
  const tiltRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const rungsRef = useRef<THREE.InstancedMesh>(null);
  const headRefs = useRef<(THREE.Mesh | null)[]>([]);

  const spin = useRef(0);
  const hovered = useRef(-1);
  const pulses = useRef<Pulse[]>([]);
  const rungsSettled = useRef(false);
  const clock = useThree((state) => state.clock);

  const scene = useMemo(() => {
    const curves = [new HelixCurve(0), new HelixCurve(Math.PI)];
    const strands = [
      {
        curve: curves[0],
        geometry: new THREE.TubeGeometry(curves[0], TUBULAR_SEGMENTS, HELIX.tube, RADIAL_SEGMENTS),
        ...createSweepMaterial("#6b3fe0", "#f1e8ff", "#d9ccff", 1),
        capColor: "#6b3fe0",
      },
      {
        curve: curves[1],
        geometry: new THREE.TubeGeometry(curves[1], TUBULAR_SEGMENTS, HELIX.tube, RADIAL_SEGMENTS),
        ...createSweepMaterial("#e34234", "#ffe0bf", "#ffb39c", -1),
        capColor: "#e34234",
      },
    ];

    const rungLength = HELIX.radius * 2 - HELIX.tube * 0.6;
    const rungRadius = 0.22;
    const rungGeometry = new THREE.CapsuleGeometry(rungRadius, rungLength - rungRadius * 2, 6, 18);
    const rungMaterial = createGlowInstanceMaterial("#d4ff3f");

    const up = new THREE.Vector3(0, 1, 0);
    const rungs: Rung[] = Array.from({ length: HELIX.rungs }, (_, i) => {
      const t = (i + 0.5) / HELIX.rungs;
      const a = curves[0].getPoint(t);
      const b = curves[1].getPoint(t);
      const direction = b.clone().sub(a).normalize();
      return {
        t,
        mid: a.clone().add(b).multiplyScalar(0.5),
        quaternion: new THREE.Quaternion().setFromUnitVectors(up, direction),
      };
    });

    const capGeometry = new THREE.SphereGeometry(HELIX.tube, 24, 16);
    const headGeometry = new THREE.SphereGeometry(HELIX.tube * 1.15, 20, 14);
    const headMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff").multiplyScalar(1.6),
      toneMapped: false,
    });

    return { strands, rungs, rungGeometry, rungMaterial, capGeometry, headGeometry, headMaterial };
  }, []);

  useEffect(
    () => () => {
      for (const strand of scene.strands) {
        strand.geometry.dispose();
        strand.material.dispose();
      }
      scene.rungGeometry.dispose();
      scene.rungMaterial.dispose();
      scene.capGeometry.dispose();
      scene.headGeometry.dispose();
      scene.headMaterial.dispose();
    },
    [scene],
  );

  // instanceColor must exist before the first render so the shader compiles with it.
  useLayoutEffect(() => {
    const mesh = rungsRef.current;
    if (!mesh) return;
    const black = new THREE.Color(0, 0, 0);
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < HELIX.rungs; i++) {
      mesh.setColorAt(i, black);
      mesh.setMatrixAt(i, hidden);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  const scratch = useMemo(
    () => ({ matrix: new THREE.Matrix4(), scale: new THREE.Vector3(), color: new THREE.Color(), point: new THREE.Vector3() }),
    [],
  );

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const m = motion.current;
    const reveal = m.reducedMotion ? 1 : clamp01((time - REVEAL_START) / REVEAL_DURATION);
    const progress = easeInOutCubic(reveal);

    // Strands draw themselves on from the bottom, led by a glowing head.
    scene.strands.forEach((strand, i) => {
      strand.geometry.setDrawRange(0, Math.ceil(progress * TUBULAR_SEGMENTS) * RADIAL_SEGMENTS * 6);
      strand.uniforms.uTime.value = time;
      strand.uniforms.uSweepStrength.value = THREE.MathUtils.damp(
        strand.uniforms.uSweepStrength.value,
        1 + m.energy * 1.6,
        4,
        delta,
      );
      const head = headRefs.current[i];
      if (head) {
        head.visible = reveal > 0 && reveal < 1;
        strand.curve.getPoint(progress, head.position);
        head.scale.setScalar(Math.sin(reveal * Math.PI) * 0.6 + 0.6);
      }
    });

    // Continuous clockwise spin (seen from above) around the vertical axis, boosted briefly by scroll / clicks.
    const speed = (TAU / SECONDS_PER_TURN) * (m.reducedMotion ? 0.25 : 1);
    spin.current -= delta * (speed + m.boost);
    if (spinRef.current) spinRef.current.rotation.y = spin.current;

    // Gentle float and pointer tilt live on the parent so the spin axis stays rigid.
    const tilt = tiltRef.current;
    if (tilt) {
      const float = m.reducedMotion ? 0 : Math.sin(time * 0.75) * 0.08;
      tilt.position.y = float;
      tilt.rotation.x = THREE.MathUtils.damp(tilt.rotation.x, -state.pointer.y * 0.07, 3, delta);
      tilt.rotation.z = THREE.MathUtils.damp(tilt.rotation.z, -state.pointer.x * 0.06, 3, delta);
    }

    const mesh = rungsRef.current;
    if (!mesh) return;

    // Rungs snap across as the strands pass them.
    if (!rungsSettled.current) {
      scene.rungs.forEach((rung, i) => {
        const grow = clamp01((progress - rung.t) / 0.07);
        const width = Math.min(1, grow * 3);
        scratch.scale.set(width, easeOutBack(grow), width);
        scratch.matrix.compose(rung.mid, rung.quaternion, scratch.scale);
        mesh.setMatrixAt(i, scratch.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (reveal >= 1) rungsSettled.current = true;
    }

    // Glow: entrance flash + an idle pulse climbing the helix + hover + click shockwaves.
    const idleHead = (time * 0.16) % 1;
    pulses.current = pulses.current.filter((p) => time - p.start < 2.4);
    scene.rungs.forEach((rung, i) => {
      const grow = clamp01((progress - rung.t) / 0.07);
      let glow = grow > 0 && grow < 1 ? Math.sin(grow * Math.PI) * 1.8 : 0;

      if (reveal >= 1) {
        let d = Math.abs(rung.t - idleHead);
        d = Math.min(d, 1 - d);
        glow += Math.exp(-d * d * 700) * 0.85;
      }
      if (hovered.current >= 0) {
        const steps = Math.abs(i - hovered.current);
        glow += Math.exp(-steps * steps * 0.35) * 2.2;
      }
      for (const p of pulses.current) {
        const age = time - p.start;
        const ring = Math.abs(Math.abs(rung.t - p.origin) - age * 0.5);
        glow += Math.exp(-ring * ring * 1600) * (1 - age / 2.4) * 4.5;
      }

      scratch.color.copy(RUNG_GLOW).multiplyScalar(glow);
      mesh.setColorAt(i, scratch.color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const rungIndexAt = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    if (!tiltRef.current) return -1;
    const local = tiltRef.current.worldToLocal(scratch.point.copy(event.point));
    const t = local.y / HELIX.height + 0.5;
    return THREE.MathUtils.clamp(Math.round(t * HELIX.rungs - 0.5), 0, HELIX.rungs - 1);
  };

  return (
    <group ref={tiltRef}>
      <group ref={spinRef}>
        {scene.strands.map((strand, i) => (
          <group key={i}>
            <mesh geometry={strand.geometry} material={strand.material} castShadow />
            <mesh
              ref={(el) => {
                headRefs.current[i] = el;
              }}
              geometry={scene.headGeometry}
              material={scene.headMaterial}
              visible={false}
            />
            <mesh geometry={scene.capGeometry} position={strand.curve.getPoint(0)}>
              <meshPhysicalMaterial color={strand.capColor} roughness={0.18} clearcoat={1} />
            </mesh>
            <mesh geometry={scene.capGeometry} position={strand.curve.getPoint(1)}>
              <meshPhysicalMaterial color={strand.capColor} roughness={0.18} clearcoat={1} />
            </mesh>
          </group>
        ))}
        <instancedMesh
          ref={rungsRef}
          args={[scene.rungGeometry, scene.rungMaterial, HELIX.rungs]}
          frustumCulled={false}
          castShadow
        />
      </group>

      {/* Generous invisible hit area so the helix is easy to hover and tap. */}
      <mesh
        onPointerMove={(e) => {
          e.stopPropagation();
          hovered.current = rungIndexAt(e);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hovered.current = -1;
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          const origin = scene.rungs[rungIndexAt(e)]?.t ?? 0.5;
          pulses.current.push({ origin, start: clock.elapsedTime });
          motion.current.kick();
        }}
      >
        <cylinderGeometry args={[HELIX.radius + 0.45, HELIX.radius + 0.45, HELIX.height, 24, 1, true]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
