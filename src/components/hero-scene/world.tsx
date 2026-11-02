"use client";

import { ContactShadows, MeshReflectorMaterial, RoundedBox, useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp01, easeOutCubic, type SceneMotion } from "./motion";
import { useQuality } from "./quality";

export const FLOOR_Y = -4.5;
const TAU = Math.PI * 2;

export const RAMP = {
  inner: 2.15,
  outer: 2.95,
  lipWidth: 0.14,
  lipHeight: 0.18,
  thickness: 0.2,
  y0: -2.9,
  y1: 7.8,
  turns: 2.1,
  angle0: -0.7,
  samples: 640,
  revealStart: 0.5,
  revealDuration: 3,
};

export function rampAt(s: number) {
  return {
    angle: RAMP.angle0 + s * RAMP.turns * TAU,
    y: RAMP.y0 + s * (RAMP.y1 - RAMP.y0),
  };
}

function rampReveal(time: number, reducedMotion: boolean) {
  if (reducedMotion) return 1;
  return easeOutCubic(clamp01((time - RAMP.revealStart) / RAMP.revealDuration));
}

/* ------------------------------------------------------------ Surfaces */

type GlossProps = {
  roughness: number;
  clearcoat: number;
  clearcoatRoughness?: number;
  emissiveIntensity?: number;
};

/** Glossy white plastic. At lower quality the clearcoat layer, a second reflection per pixel, is left out. */
function Gloss({ clearcoat, clearcoatRoughness, emissiveIntensity = 0, roughness }: GlossProps) {
  const quality = useQuality();
  return quality.clearcoat ? (
    <meshPhysicalMaterial
      color="#ffffff"
      emissive="#ffffff"
      emissiveIntensity={emissiveIntensity}
      roughness={roughness}
      clearcoat={clearcoat}
      clearcoatRoughness={clearcoatRoughness}
    />
  ) : (
    <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={emissiveIntensity} roughness={roughness} />
  );
}

/** The floor: a soft mirror, or plain gloss where the extra reflection render costs too much. */
function FloorMaterial() {
  const { reflector } = useQuality();
  if (!reflector) return <meshStandardMaterial color="#ffffff" roughness={0.35} metalness={0.05} />;
  return (
    <MeshReflectorMaterial
      color="#ffffff"
      roughness={0.5}
      metalness={0.05}
      mirror={0.65}
      mixBlur={1}
      mixStrength={0.6}
      blur={reflector.blur}
      resolution={reflector.resolution}
      depthScale={0.6}
      minDepthThreshold={0.6}
      maxDepthThreshold={1.2}
    />
  );
}

/* ---------------------------------------------------------------- Disc */

const DISC_Y = 0.9;
const DISC_DEPTH = -4.4;

/** A solid chartreuse disc behind the helix. */
function Disc() {
  // Keep the disc on the line from the camera through the helix axis, so the helix
  // always reads as centred on it whatever the viewport size or pointer parallax.
  const ref = useRef<THREE.Group>(null);
  const scratch = useMemo(() => ({ axis: new THREE.Vector3(), disc: new THREE.Vector3() }), []);
  useFrame(({ camera }) => {
    const group = ref.current;
    const parent = group?.parent;
    if (!group || !parent) return;
    const axis = parent.localToWorld(scratch.axis.set(0, DISC_Y, 0));
    const discZ = parent.localToWorld(scratch.disc.set(0, 0, DISC_DEPTH)).z;
    const t = (camera.position.z - discZ) / (camera.position.z - axis.z);
    const point = scratch.disc.copy(axis).sub(camera.position).multiplyScalar(t).add(camera.position);
    group.position.copy(parent.worldToLocal(point));
  });

  return (
    <group ref={ref} position={[0, DISC_Y, DISC_DEPTH]}>
      <mesh rotation-x={Math.PI / 2} receiveShadow>
        <cylinderGeometry args={[3.3, 3.3, 0.22, 128]} />
        <meshStandardMaterial color="#d4ff3f" roughness={0.55} emissive="#d4ff3f" emissiveIntensity={0} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------ Pedestal */

const PEDESTAL = [
  { radius: 5.2, height: 0.3 },
  { radius: 4.1, height: 0.55 },
  { radius: 2.9, height: 0.8 },
];

function Pedestal() {
  return (
    <group position-y={FLOOR_Y}>
      {PEDESTAL.map((tier) => (
        <group key={tier.radius}>
          <mesh position-y={tier.height / 2} castShadow receiveShadow>
            <cylinderGeometry args={[tier.radius, tier.radius, tier.height, 128]} />
            <Gloss roughness={0.18} clearcoat={0.6} clearcoatRoughness={0.15} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-y={tier.height}>
            <torusGeometry args={[tier.radius - 0.03, 0.03, 8, 160]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------- Scenery */

/**
 * A full 360° x 54° band from Poly Haven's "Lakeside" (CC0) panorama, of which a 198° slice is
 * mounted on a curved backdrop behind the walls so sky and water fill the doorways with real parallax.
 */
const SCENERY = {
  url: "/hero/lakeside-band.webp",
  radius: 48,
  arc: (198 / 360) * Math.PI * 2,
  /** Height / width of the 198° slice. */
  aspect: 1229 / 4506,
  /** Where the slice starts in the band (0-1, wraps): the open water, clear of the sun and rocks. */
  start: 0.66,
  /** Fraction of the image height that sits above the horizon. */
  horizon: 0.69,
  /** Horizon height in stage space, set low so the sky fills the doorways. */
  eyeLevel: -10,
};

/** The lake view through the doorways. */
const SHOW_SCENERY = true;

function Scenery() {
  const texture = useTexture(SCENERY.url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    // The backdrop is seen from inside, so mirror the slice back the right way round.
    const span = SCENERY.arc / (Math.PI * 2);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.x = -span;
    t.offset.x = SCENERY.start + span;
    t.anisotropy = 8;
  });
  const height = SCENERY.radius * SCENERY.arc * SCENERY.aspect;
  const centerY = SCENERY.eyeLevel + (SCENERY.horizon - 0.5) * height;

  return (
    <mesh position={[0, centerY, ROOM.centerZ]}>
      <cylinderGeometry args={[SCENERY.radius, SCENERY.radius, height, 96, 1, true, Math.PI - SCENERY.arc / 2, SCENERY.arc]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} fog={false} />
    </mesh>
  );
}

/* ---------------------------------------------------------------- Room */

const ROOM = { radius: 20, centerZ: -3, panelWidth: 8.6, panelHeight: 33, depth: 1.2 };
const DOOR = { width: 4.6, spring: 8 };
/** Panels left solid so the headline sits on plain wall rather than on scenery. */
const SOLID_PANELS = new Set([4]);
const RIM_GLOW = new THREE.Color("#ffffff").multiplyScalar(1.5);

function doorPath(width: number, spring: number) {
  const path = new THREE.Path();
  path.moveTo(-width / 2, 0);
  path.lineTo(-width / 2, spring);
  path.absarc(0, spring, width / 2, Math.PI, 0, true);
  path.lineTo(width / 2, 0);
  return path;
}

/** A wall panel, optionally with an arched doorway cut all the way through it. */
function createPanelGeometry(withDoor: boolean) {
  const { panelWidth, panelHeight, depth } = ROOM;
  const shape = new THREE.Shape();
  shape.moveTo(-panelWidth / 2, -1);
  shape.lineTo(panelWidth / 2, -1);
  shape.lineTo(panelWidth / 2, panelHeight);
  shape.lineTo(-panelWidth / 2, panelHeight);
  shape.closePath();

  if (withDoor) {
    const hole = doorPath(DOOR.width, DOOR.spring);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 4,
    curveSegments: 40,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function createRimGeometry() {
  const points = doorPath(DOOR.width + 0.08, DOOR.spring)
    .getSpacedPoints(160)
    .map((p) => new THREE.Vector3(p.x, p.y, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 240, 0.045, 8, false);
}

/** Wall panels on an arc around the helix, each facing the centre. */
function usePanelPlacements() {
  return useMemo(() => {
    const step = (ROOM.panelWidth - 0.15) / ROOM.radius;
    const list: { position: THREE.Vector3; rotationY: number; angle: number }[] = [];
    for (let a = Math.PI - 0.6; a <= Math.PI * 2 + 0.6; a += step) {
      const position = new THREE.Vector3(Math.cos(a) * ROOM.radius, 0, ROOM.centerZ + Math.sin(a) * ROOM.radius);
      // Face the centre: local +z points inward.
      const rotationY = Math.atan2(-Math.cos(a), -Math.sin(a));
      list.push({ position, rotationY, angle: a });
    }
    return list;
  }, []);
}

function Room() {
  const quality = useQuality();
  const panels = usePanelPlacements();
  const geometry = useMemo(() => {
    const haze = new THREE.ShapeGeometry(new THREE.Shape(doorPath(DOOR.width, DOOR.spring).getPoints(48)));
    return { door: createPanelGeometry(true), solid: createPanelGeometry(false), rim: createRimGeometry(), haze };
  }, []);
  useEffect(() => () => Object.values(geometry).forEach((g) => g.dispose()), [geometry]);

  return (
    <group position-y={FLOOR_Y}>
      <mesh rotation-x={-Math.PI / 2} position-z={ROOM.centerZ} receiveShadow>
        <circleGeometry args={[ROOM.radius + 0.5, 128]} />
        <FloorMaterial />
      </mesh>
      {panels.map(({ position, rotationY }, i) => (
        <group key={i} position={position} rotation-y={rotationY}>
          <mesh geometry={SOLID_PANELS.has(i) ? geometry.solid : geometry.door} receiveShadow>
            <Gloss emissiveIntensity={0.75} roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.12} />
          </mesh>
          {!SOLID_PANELS.has(i) && (
            <>
              {/* Soft white haze in the opening, like distance seen through glass. */}
              <mesh geometry={geometry.haze}>
                <meshBasicMaterial color="#ffffff" transparent opacity={0.2} depthWrite={false} />
              </mesh>
              <mesh geometry={geometry.rim} position-z={ROOM.depth / 2 + 0.12}>
                <meshBasicMaterial color={RIM_GLOW} toneMapped={false} />
              </mesh>
            </>
          )}
        </group>
      ))}
      <ContactShadows position-y={0.02} scale={16} blur={2.2} far={6} opacity={0.55} resolution={quality.contactShadowResolution} color="#3c3c48" />
    </group>
  );
}

/* -------------------------------------------------------------- Plants */

type PlantModel = "fern" | "calathea";
const PLANT_URLS: Record<PlantModel, string> = {
  fern: "/hero/plants/fern_02/fern_02_512.gltf",
  calathea: "/hero/plants/calathea_orbifolia_01/calathea_orbifolia_01_512.gltf",
};

/** Each Poly Haven file holds several variants side by side; split them out and centre each one. */
function usePlantVariants(model: PlantModel) {
  const { scene } = useGLTF(PLANT_URLS[model]);
  return useMemo(
    () =>
      scene.children.map((child) => {
        const variant = child.clone(true);
        variant.position.set(0, 0, 0);
        return variant;
      }),
    [scene],
  );
}

type PlantSpec = { model: PlantModel; variant: number; position: [number, number, number]; scale: number; rotation: number };
type Planter = { position: [number, number, number]; rotationY: number; shape: "round" | "box"; size: number; plants: PlantSpec[] };

function Plant({ spec }: { spec: PlantSpec }) {
  const variants = usePlantVariants(spec.model);
  const object = useMemo(() => variants[spec.variant % variants.length].clone(true), [variants, spec.variant]);
  return <primitive object={object} position={spec.position} scale={spec.scale} rotation-y={spec.rotation} />;
}

function usePlanters(): Planter[] {
  const panels = usePanelPlacements();
  return useMemo(() => {
    const planters: Planter[] = [
      // Round planter in the bottom-left corner, below the copy.
      {
        position: [-12.5, 0, 0.5],
        rotationY: 0,
        shape: "round",
        size: 1.4,
        plants: [
          { model: "calathea", variant: 1, position: [-0.4, 0.8, 0.1], scale: 4.2, rotation: 0.4 },
          { model: "fern", variant: 0, position: [0.5, 0.8, -0.2], scale: 3.6, rotation: 1.8 },
        ],
      },
    ];
    // Long planters at the foot of a few doorways.
    panels.forEach(({ position, rotationY, angle }, i) => {
      if (![5, 6, 7].includes(i)) return;
      const inward = new THREE.Vector3(-Math.cos(angle), 0, -Math.sin(angle)).multiplyScalar(1.6);
      planters.push({
        position: [position.x + inward.x, 0, position.z + inward.z],
        rotationY,
        shape: "box",
        size: 1,
        plants: [
          { model: "fern", variant: i, position: [-1.4, 0.6, 0], scale: 4.5, rotation: i },
          { model: "calathea", variant: i + 1, position: [0, 0.6, 0.1], scale: 4.8, rotation: i * 2 },
          { model: "fern", variant: i + 2, position: [1.4, 0.6, 0], scale: 4.2, rotation: i * 3 },
        ],
      });
    });
    return planters;
  }, [panels]);
}

function Planters() {
  const planters = usePlanters();
  return (
    <group position-y={FLOOR_Y}>
      {planters.map((planter, i) => (
        <group key={i} position={planter.position} rotation-y={planter.rotationY}>
          {planter.shape === "round" ? (
            <mesh position-y={0.4} receiveShadow castShadow>
              <cylinderGeometry args={[planter.size, planter.size * 0.92, 0.8, 64]} />
              <Gloss roughness={0.3} clearcoat={0.6} />
            </mesh>
          ) : (
            <RoundedBox args={[4.4, 0.6, 1.2]} radius={0.12} position-y={0.3} receiveShadow>
              <Gloss roughness={0.3} clearcoat={0.6} />
            </RoundedBox>
          )}
          {planter.plants.map((spec, j) => (
            <Plant key={j} spec={spec} />
          ))}
        </group>
      ))}
    </group>
  );
}

/* --------------------------------------------------------- Spiral ramp */

/** Sweeps a closed (radius, dy) profile along the spiral; indices are ordered by sample so drawRange reveals it. */
function createRampGeometry(profile: [number, number][]) {
  const n = profile.length;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= RAMP.samples; i++) {
    const { angle, y } = rampAt(i / RAMP.samples);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    for (let e = 0; e < n; e++) {
      const [r0, y0] = profile[e];
      const [r1, y1] = profile[(e + 1) % n];
      positions.push(c * r0, y + y0, s * r0, c * r1, y + y1, s * r1);
    }
  }
  for (let i = 0; i < RAMP.samples; i++) {
    for (let e = 0; e < n; e++) {
      const a = (i * n + e) * 2;
      const b = ((i + 1) * n + e) * 2;
      indices.push(a, a + 1, b + 1, a, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return { geometry, indicesPerSample: n * 6 };
}

class RampEdgeCurve extends THREE.Curve<THREE.Vector3> {
  constructor(
    private readonly radius: number,
    private readonly dy: number,
  ) {
    super();
  }

  override getPoint(t: number, target = new THREE.Vector3()) {
    const { angle, y } = rampAt(t);
    return target.set(Math.cos(angle) * this.radius, y + this.dy, Math.sin(angle) * this.radius);
  }
}

const EDGE_SEGMENTS = 700;
const EDGE_RADIAL = 6;

function SpiralRamp({ motion }: { motion: React.RefObject<SceneMotion> }) {
  const parts = useMemo(() => {
    const outerLip = RAMP.outer + RAMP.lipWidth;
    const ramp = createRampGeometry([
      [RAMP.inner, 0],
      [RAMP.outer, 0],
      [RAMP.outer, RAMP.lipHeight],
      [outerLip, RAMP.lipHeight],
      [outerLip, -RAMP.thickness],
      [RAMP.inner, -RAMP.thickness],
    ]);
    const edges = [
      new THREE.TubeGeometry(new RampEdgeCurve(RAMP.inner + 0.02, 0.025), EDGE_SEGMENTS, 0.032, EDGE_RADIAL),
      new THREE.TubeGeometry(new RampEdgeCurve(RAMP.outer - 0.03, 0.02), EDGE_SEGMENTS, 0.022, EDGE_RADIAL),
    ];
    return { ramp, edges };
  }, []);

  useEffect(
    () => () => {
      parts.ramp.geometry.dispose();
      parts.edges.forEach((g) => g.dispose());
    },
    [parts],
  );

  const settled = useRef(false);
  useFrame((state) => {
    if (settled.current) return;
    const p = rampReveal(state.clock.elapsedTime, motion.current.reducedMotion);
    parts.ramp.geometry.setDrawRange(0, Math.ceil(p * RAMP.samples) * parts.ramp.indicesPerSample);
    for (const edge of parts.edges) edge.setDrawRange(0, Math.ceil(p * EDGE_SEGMENTS) * EDGE_RADIAL * 6);
    if (p >= 1) settled.current = true;
  });


  return (
    <group>
      <mesh geometry={parts.ramp.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#e2d2f6"
          roughness={0.42}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      {parts.edges.map((edge, i) => (
        <mesh key={i} geometry={edge}>
          <meshBasicMaterial color="#fbf7ff" />
        </mesh>
      ))}
    </group>
  );
}

/* --------------------------------------------------------------- World */

export function Backdrop() {
  // On narrow screens the plants would sit behind the copy, so skip them (and their download).
  const wide = useThree((state) => state.size.width / state.size.height > 1.15);
  const quality = useQuality();

  return (
    <>
      <Room />
      <Disc />
      <Pedestal />
      {/* Photographic assets stream in after the rest of the scene is up. */}
      <Suspense fallback={null}>
        {SHOW_SCENERY && <Scenery />}
        {wide && quality.plants && <Planters />}
      </Suspense>
    </>
  );
}

export function HelixSurroundings({ motion }: { motion: React.RefObject<SceneMotion> }) {
  return <SpiralRamp motion={motion} />;
}
