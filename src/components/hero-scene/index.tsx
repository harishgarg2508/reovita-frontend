"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { DnaHelix } from "./dna-helix";
import { clamp01, easeOutCubic, SceneMotion } from "./motion";
import { FeatureBalls } from "./feature-balls";
import { detectQuality, lowerQuality, QUALITY, QualityContext, useQuality, type Quality } from "./quality";
import { Backdrop, HelixSurroundings } from "./world";

const INTRO_DURATION = 3.4;

/** Places the helix to the right of the copy on wide screens and centres it on narrow ones. */
function Stage({ motion }: { motion: RefObject<SceneMotion> }) {
  const aspect = useThree((state) => state.size.width / state.size.height);
  const wide = aspect > 1.15;
  const portrait = aspect < 0.8;
  const x = wide ? THREE.MathUtils.clamp(aspect * 2.25, 2.8, 4.6) : portrait ? 1.7 : 1.2;
  const scale = wide ? 1 : portrait ? 0.6 : 0.8;
  const y = wide ? 0 : -1;

  return (
    <group position={[x, y, 0]} scale={scale}>
      <Backdrop />
      <group scale={0.9}>
        <DnaHelix motion={motion} />
      </group>
      <HelixSurroundings motion={motion} />
      <FeatureBalls motion={motion} />
    </group>
  );
}

function CameraRig({ motion }: { motion: RefObject<SceneMotion> }) {
  const look = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const m = motion.current;
    const intro = m.reducedMotion ? 1 : easeOutCubic(clamp01(state.clock.elapsedTime / INTRO_DURATION));

    // Scroll: pushes the camera in a little and spins the helix with the scroll velocity.
    const scrollY = window.scrollY;
    const scrolled = clamp01(scrollY / window.innerHeight);
    m.update(delta, scrollY);

    const parallax = m.reducedMotion ? 0 : 1;
    target.current.set(
      state.pointer.x * 0.7 * parallax,
      THREE.MathUtils.lerp(-3, 0.5, intro) + state.pointer.y * 0.4 * parallax - scrolled * 1.2,
      THREE.MathUtils.lerp(24, 16, intro) - scrolled * 2.5,
    );
    state.camera.position.lerp(target.current, 1 - Math.exp(-(intro < 1 ? 6 : 2.5) * delta));

    look.current.set(0, 0.2 - scrolled * 0.8, 0);
    state.camera.lookAt(look.current);
  });

  return null;
}

function Lighting() {
  const { shadowMapSize } = useQuality();
  return (
    <>
      <ambientLight intensity={0.2} color="#ffffff" />
      {/* Key: soft, warm, and the only shadow caster. Remounted when the shadow map size changes. */}
      <directionalLight
        key={shadowMapSize}
        castShadow={shadowMapSize > 0}
        position={[5, 22, 7]}
        intensity={1.5}
        color="#ffffff"
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 1, 60]} />
      </directionalLight>
      {/* Fill */}
      <directionalLight position={[-10, 3, 6]} intensity={0.45} color="#f4f6ff" />
      {/* Rim */}
      <directionalLight position={[2, 6, -12]} intensity={0.9} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#d2d2d6"]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[0, 6, -8]} scale={[14, 6, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[7, 1, 4]} rotation-y={-Math.PI / 2.4} scale={[4, 10, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[-7, 0, 3]} rotation-y={Math.PI / 2.4} scale={[4, 8, 1]} />
      </Environment>
    </>
  );
}

/**
 * Compiles every shader before the first frame is shown. Without this, compilation happens during the
 * intro and a slow machine stutters through it; with it, the intro starts only once it can play smoothly.
 */
function Warmup({ onReady }: { onReady: (ready: true) => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  const frameloop = useThree((state) => state.frameloop);
  useEffect(() => {
    let active = true;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .finally(() => active && onReady(true));
    return () => {
      active = false;
    };
  }, [gl, scene, camera, onReady]);
  // On-demand rendering (reduced motion, software rendering) draws nothing until asked to.
  useEffect(() => invalidate(), [frameloop, invalidate]);
  return null;
}

/** If WebGL fails anyway (driver crash, context refused), the hero keeps its copy on a plain background. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroScene({ eventSource }: { eventSource: RefObject<HTMLElement | null> }) {
  // This module only ever loads in the browser, so the device can be inspected during the first render.
  const [detected] = useState(detectQuality);
  if (!detected) return null;
  return (
    <SceneBoundary>
      <LiveScene eventSource={eventSource} initialQuality={detected.quality} slowNetwork={detected.slowNetwork} />
    </SceneBoundary>
  );
}

function LiveScene({
  eventSource,
  initialQuality,
  slowNetwork,
}: {
  eventSource: RefObject<HTMLElement | null>;
  initialQuality: Quality;
  slowNetwork: boolean;
}) {
  const motion = useRef(new SceneMotion());
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // Starts from the device guess, then steps down (never up) while the measured frame rate stays low.
  const [quality, setQuality] = useState(initialQuality);
  const still = quality === "still";
  const base = QUALITY[quality];
  // On a slow or metered connection, skip the optional plant downloads.
  const settings = slowNetwork && base.plants ? { ...base, plants: false } : base;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      // Software rendering is drawn settled, exactly like the reduced-motion version.
      motion.current.setReducedMotion(query.matches || still);
      setReducedMotion(query.matches || still);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [still]);

  // Stop rendering entirely while the hero is scrolled out of view.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "100px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Nothing is drawn until the shaders are compiled; switching on then also starts the intro clock at zero.
  const frameloop = !ready || !visible ? "never" : reducedMotion ? "demand" : "always";

  return (
    <div
      ref={container}
      data-hero-quality={quality}
      data-hero-lite={quality === "low" || still ? "" : undefined}
      className={`absolute inset-0 transition-opacity duration-1000 ease-out ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        eventSource={eventSource as RefObject<HTMLElement>}
        eventPrefix="client"
        frameloop={frameloop}
        dpr={[1, settings.dpr]}
        flat
        shadows="soft"
        camera={{ position: [0, -3, 24], fov: 34, near: 0.1, far: 300 }}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance", stencil: false }}
      >
        <QualityContext value={settings}>
          {frameloop === "always" && <PerformanceMonitor onDecline={() => setQuality(lowerQuality)} />}
          {/* Far-only fog: blends the floor into the backdrop without touching the subject. */}
          <fog attach="fog" args={["#ffffff", 60, 170]} />
          <Lighting />
          <CameraRig motion={motion} />
          <Stage motion={motion} />
          <EffectComposer multisampling={settings.multisampling}>
            {settings.bloom && <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.1} intensity={0.3} radius={0.4} />}
          </EffectComposer>
          <Warmup onReady={setReady} />
        </QualityContext>
      </Canvas>
    </div>
  );
}
