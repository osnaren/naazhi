import { NOISE_GLSL } from './noise';

export const planetVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vLocal;
varying vec3 vWorld;
void main() {
  vLocal = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

/**
 * One shader, five looks (uKind): 0 rocky, 1 banded gas giant, 2 cratered moon,
 * 3 cloud-veiled, 4 shadow graha (Rahu and Kethu, an eclipse ring of light around darkness).
 * Lit by the Sun at the origin with a soft wrap, plus an atmosphere rim.
 */
export const planetFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform float uSeed;
uniform int uKind;
uniform vec3 uBase;
uniform vec3 uGlow;
uniform float uHighlight;
varying vec3 vNormal;
varying vec3 vLocal;
varying vec3 vWorld;

vec3 surface(vec3 p) {
  vec3 s = vec3(uSeed * 13.1, uSeed * 7.7, uSeed * 3.3);
  if (uKind == 1) {
    float warp = nzFbm(p * 2.2 + s + vec3(uTime * 0.01, 0.0, 0.0));
    float bands = sin(p.y * 13.0 + warp * 3.2) * 0.5 + 0.5;
    float fine = sin(p.y * 41.0 + warp * 6.0) * 0.5 + 0.5;
    vec3 light = mix(uBase, vec3(1.0, 0.96, 0.88), 0.35);
    vec3 dark = uBase * 0.45;
    vec3 col = mix(dark, light, bands);
    return mix(col, col * 0.82, fine * 0.4);
  }
  if (uKind == 2) {
    float maria = smoothstep(0.05, 0.35, nzFbm(p * 1.6 + s));
    float craters = nzRidge(p * 5.0 + s);
    vec3 col = mix(uBase, uBase * 0.55, maria);
    return col * (0.82 + craters * 0.35);
  }
  if (uKind == 3) {
    float clouds = nzFbm(p * 2.6 + s + vec3(uTime * 0.015, 0.0, uTime * 0.01));
    float swirl = nzFbm(p * 6.0 + clouds * 2.0 + s);
    return mix(uBase * 0.85, vec3(1.0, 0.97, 0.94), smoothstep(-0.2, 0.6, clouds + swirl * 0.4) * 0.55);
  }
  float terrain = nzFbm(p * 3.0 + s);
  float detail = nzRidge(p * 9.0 + s);
  vec3 col = mix(uBase * 0.55, uBase * 1.15, smoothstep(-0.4, 0.5, terrain));
  return col * (0.85 + detail * 0.25);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 L = normalize(-vWorld);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  if (uKind == 4) {
    float smoke = nzFbm(normalize(vLocal) * 3.0 + vec3(uTime * 0.05, uSeed, -uTime * 0.03));
    vec3 core = vec3(0.012, 0.01, 0.02) + uBase * 0.04 * (smoke * 0.5 + 0.5);
    float ring = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    vec3 col = core + uGlow * ring * (1.8 + smoke * 1.2 + uHighlight * 1.5);
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  float ndl = dot(N, L);
  float diffuse = smoothstep(-0.25, 1.0, ndl);
  vec3 surf = surface(normalize(vLocal));
  vec3 col = surf * (0.1 + diffuse * 0.92);
  col += mix(vec3(0.03, 0.03, 0.07), uBase * 0.06, 0.6) * (1.0 - diffuse);
  float rimLit = smoothstep(-0.4, 0.6, ndl);
  col += uGlow * fres * (0.25 + rimLit * 0.8 + uHighlight * 1.1);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const ringFragment = /* glsl */ `
${NOISE_GLSL}
uniform vec3 uBase;
uniform float uInner;
uniform float uOuter;
varying vec3 vLocal;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  float r = length(vLocal.xy);
  float t = (r - uInner) / (uOuter - uInner);
  float bands = nzFbm(vec3(t * 18.0, 0.0, 0.0)) * 0.5 + 0.5;
  float gaps = smoothstep(0.02, 0.1, abs(t - 0.62));
  float alpha = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t) * (0.35 + bands * 0.65) * gaps;
  vec3 L = normalize(-vWorld);
  float lit = 0.35 + 0.65 * abs(dot(normalize(vNormal), L));
  gl_FragColor = vec4(uBase * (0.7 + bands * 0.6) * lit * 1.2, alpha * 0.85);
}
`;
