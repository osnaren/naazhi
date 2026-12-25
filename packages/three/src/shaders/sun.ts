import { NOISE_GLSL } from './noise';

export const sunVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;
void main() {
  vPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/** Living plasma: two layers of drifting fractal noise, hot core, brighter limb. */
export const sunFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform vec3 uCore;
uniform vec3 uHot;
uniform vec3 uEdge;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;
void main() {
  vec3 p = normalize(vPos);
  float t = uTime * 0.04;
  float cells = nzFbm(p * 3.2 + vec3(t, -t * 0.6, t * 0.3));
  float flow = nzFbm(p * 7.5 + cells * 1.4 + vec3(-t * 1.6, t, 0.0));
  float heat = clamp(0.55 + 0.45 * cells + 0.35 * flow, 0.0, 1.0);
  vec3 col = mix(uEdge, uCore, smoothstep(0.15, 0.7, heat));
  col = mix(col, uHot, smoothstep(0.72, 1.0, heat));
  float fres = 1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0);
  col += uHot * pow(fres, 2.2) * 0.9;
  gl_FragColor = vec4(col * 2.4, 1.0);
}
`;

export const coronaVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** Soft halo with slow rays, drawn on a camera-facing plane and added to the scene. */
export const coronaFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform vec3 uColor;
uniform float uInner;
varying vec2 vUv;
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  float a = atan(c.y, c.x);
  float rays = nzFbm(vec3(cos(a) * 2.2, sin(a) * 2.2, uTime * 0.05)) * 0.5 + 0.5;
  float halo = smoothstep(1.0, uInner, r);
  halo = pow(halo, 2.6) * (0.65 + 0.7 * rays);
  float glow = exp(-pow(max(r - uInner, 0.0) * 3.2, 1.2)) * 0.55;
  float edge = smoothstep(1.0, 0.55, r);
  float alpha = clamp(halo + glow, 0.0, 1.0) * smoothstep(uInner * 0.92, uInner * 1.05, r) * edge;
  gl_FragColor = vec4(uColor * (1.4 + rays) * alpha, alpha);
}
`;
