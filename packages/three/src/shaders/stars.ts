import { NOISE_GLSL } from './noise';

export const starsVertex = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aPhase * 1.7) + aPhase * 40.0);
  vColor = aColor;
  gl_PointSize = aSize * uPixelRatio * (260.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

export const starsFragment = /* glsl */ `
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = smoothstep(0.5, 0.0, d);
  float spark = pow(core, 6.0) * 1.6;
  float alpha = (pow(core, 2.2) + spark) * vTwinkle;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor * (1.0 + spark), alpha);
}
`;

/** A deep, faint nebula painted on the inside of a large sphere. */
export const nebulaFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
varying vec3 vLocal;
${NOISE_GLSL}
void main() {
  vec3 p = normalize(vLocal);
  float t = uTime * 0.005;
  float n1 = nzFbm(p * 1.8 + vec3(t, 0.0, -t));
  float n2 = nzFbm(p * 3.6 + n1 * 1.5 + vec3(0.0, t, 0.0));
  float band = exp(-pow(p.y * 2.2 + n1 * 0.6, 2.0));
  vec3 col = uA * smoothstep(-0.2, 0.7, n1) * 0.5;
  col += uB * smoothstep(0.0, 0.8, n2) * band * 0.6;
  col += uC * pow(max(n2, 0.0), 3.0) * band * 0.9;
  gl_FragColor = vec4(col * 0.42, 1.0);
}
`;
