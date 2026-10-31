import * as THREE from "three";

export type SweepUniforms = {
  uTime: { value: number };
  uSweepColor: { value: THREE.Color };
  uRimColor: { value: THREE.Color };
  uSweepStrength: { value: number };
  uDirection: { value: number };
};

/**
 * Glossy "candy plastic" with two comet-shaped light sweeps that travel along
 * the geometry's uv.x (the length of a TubeGeometry) plus a soft fresnel rim.
 */
export function createSweepMaterial(
  color: THREE.ColorRepresentation,
  sweepColor: THREE.ColorRepresentation,
  rimColor: THREE.ColorRepresentation,
  direction: 1 | -1,
) {
  const uniforms: SweepUniforms = {
    uTime: { value: 0 },
    uSweepColor: { value: new THREE.Color(sweepColor) },
    uRimColor: { value: new THREE.Color(rimColor) },
    uSweepStrength: { value: 1 },
    uDirection: { value: direction },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.24,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.9,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vAlong;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = uv.x;");

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uTime;
        uniform vec3 uSweepColor;
        uniform vec3 uRimColor;
        uniform float uSweepStrength;
        uniform float uDirection;
        varying float vAlong;

        float comet(float along, float head) {
          float d = fract(head - along);
          return smoothstep(0.0, 0.012, d) * pow(1.0 - d, 26.0);
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        float along = uDirection > 0.0 ? vAlong : 1.0 - vAlong;
        float head = uTime * 0.11;
        float sweep = comet(along, head) + 0.7 * comet(along, head + 0.5);
        float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
        totalEmissiveRadiance += uSweepColor * sweep * 1.1 * uSweepStrength + uRimColor * rim * 0.1;`,
      );
  };

  return { material, uniforms };
}

/**
 * Glossy material whose per-instance colour is used as *emissive glow* rather
 * than as a diffuse tint, so rungs can flash without losing their base colour.
 */
export function createGlowInstanceMaterial(color: THREE.ColorRepresentation) {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.1,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.04,
  });

  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <color_fragment>", "")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\ntotalEmissiveRadiance += vColor;\n#endif",
      );
  };

  return material;
}
