"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { MotionValue } from "framer-motion";

/**
 * WaterHero — 3-layer WebGL water scene:
 * - Layer 1 (`bgCvs`, z-0): sunset sky, sun disc, horizon, and ocean ripples (never scales/moves).
 * - Layer 2 (`midCvs` + `middleLayer`, z-20/z-25): optional horizon-standing heading with water reflection & cards.
 * - Layer 3 (`fgCvs` + `children`, z-30): "ARC" & "LEAD DESK" + reflection & hero copy in front.
 */

type Props = {
  /** Optional scene image. Crop so its horizon aligns with `horizon`. */
  src?: string;
  /** [leftWord, rightWord] */
  title?: [string, string];
  /** Optional Layer 2 centered title standing on the horizon (with water reflection). */
  midTitle?: string;
  /** Font family string (e.g. from next/font or CSS stack). */
  fontFamily?: string;
  /** Horizon line, 0 = top, 1 = bottom */
  horizon?: number;
  /** Line the front split title stands on (must be >= horizon) */
  baseline?: number;
  /** Scroll-driven outward growth factor of the split heading & reflection (default 1). */
  textScale?: MotionValue<number>;
  /** Additional horizontal outward drift of the left/right title halves in UV units (default 0). */
  textDrift?: MotionValue<number>;
  /** Opacity multiplier for the split heading & reflection (default 1). */
  textAlpha?: MotionValue<number>;
  /** Scroll-driven scale of the Layer 2 centered horizon heading (default 1). */
  midScale?: MotionValue<number>;
  /** Opacity multiplier of the Layer 2 centered horizon heading (default 0 when midTitle set unless animated). */
  midAlpha?: MotionValue<number>;
  /** Scroll-driven sunset progress (0 = initial sunset, 1 = sun hidden below horizon & pure #000 black). */
  sunsetProgress?: MotionValue<number>;
  /** Scroll-driven moonrise progress for night variant (0 = below horizon & #000 black, 1 = full moonlit sky). */
  moonProgress?: MotionValue<number>;
  /** Layer rendered above water/sunset and behind Layer 2/3 overlays (e.g. uniform dark dim scrim). */
  backdropOverlay?: ReactNode;
  /** Layer 2 DOM content sandwiched in front of water/sunset and behind "ARC LEAD DESK". */
  middleLayer?: ReactNode;
  /** Scene visual theme: "sunset" (default Hero) or "night" (moonlit starry ocean footer). */
  variant?: "sunset" | "night";
  /** Force centered 2-row stacked heading on mobile (< 768px) or single-row split on desktop. */
  twoRow?: boolean;
  /** Mobile 2-row alignment mode: "center" (default, 28vw/19vw) or "staggered" (equal 24vw size, Row 1 left / Row 2 right). */
  twoRowAlign?: "center" | "staggered";
  /** Optional outer class override (defaults to `min-h-[100dvh]`). */
  className?: string;
  /** Front hero foreground overlay (z-30). */
  children?: ReactNode;
};

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){
  vUv = vec2(p.x*.5+.5, .5-p.y*.5);
  gl_Position = vec4(p,0.,1.);
}`;

const SHARED_GLSL_HELPERS = `
float hash(vec2 p){
  vec2 q = fract(p*vec2(123.34,456.21));
  q += dot(q, q+45.32);
  return fract(q.x*q.y);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
}
vec2 plane(vec2 uv){
  float asp = uRes.x/uRes.y;
  float zd = 1./(max(uv.y-uHorizon,0.)+.06);
  return vec2((uv.x-.5)*asp*zd, zd);
}
float ripple(vec2 uv){
  vec2 q = plane(uv);
  float s = 0.;
  for(int i=0;i<8;i++){
    vec4 dr = uDrops[i];
    float age = uTime - dr.z;
    if(dr.w > 0. && age > 0. && age < 4.5){
      float r = length(q - dr.xy);
      float front = age*1.4;
      float x = r - front;
      float pkt = (x+.25)/.45;
      float env = exp(-pkt*pkt);
      s += dr.w * env * cos(x*17.) * exp(-age*.9) / sqrt(.3+front);
    }
  }
  return s;
}`;

const FRAG_BG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uScene;
uniform vec2  uRes;
uniform vec4  uDrops[8];
uniform float uActive;
uniform float uTime, uWaveTime, uHorizon, uSceneAspect, uSunset, uHasUserScene, uNight, uMoon;

${SHARED_GLSL_HELPERS}

float height(vec2 p, float t){
  float h=0., a=.5; vec2 f=vec2(1.3,2.2);
  for(int i=0;i<5;i++){
    float fi=float(i);
    h += a*noise(p*f + vec2(t*(.03+.02*fi)+fi*13.7, t*.02*(fi+1.)+fi*7.3));
    f *= vec2(1.8,1.9); a *= .6;
  }
  return h;
}
vec2 cover(vec2 uv){
  float sa = uRes.x/uRes.y; vec2 s = vec2(1.);
  if(sa > uSceneAspect) s.y = uSceneAspect/sa; else s.x = sa/uSceneAspect;
  return (uv-.5)*s+.5;
}
vec3 skyBand(float t, float redAmt){
  vec3 o0 = vec3(0.141, 0.094, 0.110);
  vec3 o1 = vec3(0.349, 0.220, 0.235);
  vec3 o2 = vec3(0.722, 0.361, 0.220);
  vec3 o3 = vec3(0.898, 0.537, 0.263);
  vec3 o4 = vec3(0.965, 0.698, 0.369);

  vec3 r0 = vec3(0.024, 0.005, 0.004);
  vec3 r1 = vec3(0.105, 0.012, 0.008);
  vec3 r2 = vec3(0.295, 0.028, 0.012);
  vec3 r3 = vec3(0.460, 0.048, 0.016);
  vec3 r4 = vec3(0.560, 0.072, 0.018);

  vec3 c0 = mix(o0, r0, redAmt);
  vec3 c1 = mix(o1, r1, redAmt);
  vec3 c2 = mix(o2, r2, redAmt);
  vec3 c3 = mix(o3, r3, redAmt);
  vec3 c4 = mix(o4, r4, redAmt);

  vec3 g = mix(c0, c1, smoothstep(0.00, 0.32, t));
  g = mix(g, c2, smoothstep(0.32, 0.68, t));
  g = mix(g, c3, smoothstep(0.68, 0.90, t));
  g = mix(g, c4, smoothstep(0.90, 1.00, t));
  return g;
}
vec3 evalSky(vec2 skyUv, float sunset, float asp){
  float hy = max(uHorizon, 0.001);
  float t = clamp(skyUv.y / hy, 0., 1.);
  float redAmt = smoothstep(0.04, 0.48, sunset);
  float darkMul = 1. - smoothstep(0.44, 0.94, sunset);

  vec3 col = skyBand(t, redAmt) * darkMul;

  float sunR = max(0.014, min(hy * 0.135, asp * 0.045));
  float sunMove = smoothstep(0.0, 0.68, sunset);
  float sunY = mix(hy * 0.56, hy + sunR * 1.25, sunMove);
  float sunVis = 1. - smoothstep(0.42, 0.72, sunset);

  // Horizon radial glow (shrinks and fades as the sun dips below horizon & sky darkens)
  float hDist = length(vec2((skyUv.x - 0.34) * asp, skyUv.y - hy));
  float hNorm = clamp(hDist / 0.46, 0., 1.);
  float hGlow = mix(0.95, 0.60, smoothstep(0.0, 0.18, hNorm)) * (1. - smoothstep(0.18, 1.0, hNorm));
  if(hNorm < 0.18){
    hGlow = mix(0.95, 0.60, hNorm / 0.18);
  }
  vec3 hColor = mix(vec3(1.0, 0.88, 0.66), vec3(0.86, 0.24, 0.06), redAmt);
  col = mix(col, hColor * darkMul, hGlow * (0.35 + 0.65 * sunVis));

  // Atmospheric sun halo & constant-size sun disc (clipped at uHorizon because only skyUv.y < uHorizon renders)
  float sDist = length(vec2((skyUv.x - 0.34) * asp, skyUv.y - sunY));
  float haloN = clamp((sDist - sunR * 0.85) / max(sunR * 2.95, 0.01), 0., 1.);
  float haloA = (1. - haloN) * (1. - haloN) * 0.34 * sunVis * darkMul;
  vec3 haloCol = mix(vec3(1.0, 0.86, 0.64), vec3(0.92, 0.28, 0.08), redAmt);
  col += haloCol * haloA;

  float discA = (1. - smoothstep(sunR * 0.78, sunR, sDist)) * 0.88 * (1. - smoothstep(0.62, 0.76, sunset));
  vec3 discCol = mix(vec3(1.0, 0.95, 0.86), vec3(0.98, 0.36, 0.10), smoothstep(0.05, 0.56, sunset));
  col = mix(col, discCol, discA);

  return col;
}
float starLayer(vec2 p, float scale, float seed, float t){
  vec2 uv = p * scale;
  vec2 id = floor(uv);
  vec2 gv = fract(uv) - 0.5;
  float n1 = hash(id + seed * 17.3);
  float n2 = hash(id * 1.37 + seed * 53.1);
  vec2 offs = vec2(n1 - 0.5, n2 - 0.5) * 0.72;
  float d = length(gv - offs);
  float sz = mix(0.016, 0.068, pow(n2, 4.0));
  float spark = smoothstep(sz, 0.0, d);
  float twinkle = 0.74 + 0.26 * sin(t * 1.35 + n1 * 31.4);
  float exist = step(0.968, n1);
  return spark * twinkle * exist;
}
vec3 evalNightSky(vec2 skyUv, float asp, float waveTime, float moonIn){
  float hy = max(uHorizon, 0.001);
  float t = clamp(skyUv.y / hy, 0., 1.);
  float nightDark = smoothstep(0.02, 0.56, moonIn);

  vec3 n0 = vec3(0.016, 0.025, 0.044);
  vec3 n1 = vec3(0.028, 0.048, 0.078);
  vec3 n2 = vec3(0.056, 0.092, 0.140);
  vec3 n3 = vec3(0.088, 0.136, 0.194);

  vec3 col = mix(n0, n1, smoothstep(0.0, 0.38, t));
  col = mix(col, n2, smoothstep(0.38, 0.76, t));
  col = mix(col, n3, smoothstep(0.76, 1.0, t));
  col *= nightDark;

  // Subtle diagonal Milky Way stardust across upper sky
  float starsVis = smoothstep(0.06, 0.66, moonIn);
  float mwBand = exp(-pow((skyUv.x - 0.58 - (hy - skyUv.y) * 1.15) * 3.8, 2.0));
  float mwDust = noise(vec2(skyUv.x * asp * 8.0, skyUv.y * 14.0))
               * noise(vec2(skyUv.x * asp * 16.0 + 3.1, skyUv.y * 24.0))
               * mwBand * smoothstep(0.95, 0.15, t);
  col += vec3(0.10, 0.14, 0.21) * mwDust * 0.65 * starsVis;

  // Starfield layers fading gently near horizon mist
  vec2 starP = vec2(skyUv.x * asp, skyUv.y);
  float starsMask = smoothstep(0.96, 0.30, t);
  float s1 = starLayer(starP, 82.0, 1.0, waveTime);
  float s2 = starLayer(starP, 165.0, 2.0, waveTime * 1.15);
  float s3 = starLayer(starP, 260.0, 3.0, waveTime * 0.9);
  float totalStars = (s1 * 1.1 + s2 * 0.75 + s3 * 0.5) * starsMask;
  col += vec3(0.84, 0.92, 1.0) * totalStars * starsVis;

  // Moon rises cleanly from behind uHorizon (clipped by skyUv.y < uHorizon), inverse of sunset
  float moonR = max(0.016, min(hy * 0.142, asp * 0.045));
  float moonMove = smoothstep(0.08, 0.88, moonIn);
  float moonY = mix(hy + moonR * 1.25, hy * 0.56, moonMove);
  float moonVis = smoothstep(0.06, 0.38, moonIn);

  // Horizon moonbeam reflection source (grows across ripples as moon clears the horizon)
  float hDist = length(vec2((skyUv.x - 0.34) * asp, skyUv.y - hy));
  float hNorm = clamp(hDist / 0.34, 0., 1.);
  float hGlow = pow(1. - hNorm, 2.2);
  col = mix(col, vec3(0.68, 0.78, 0.90) * nightDark, hGlow * (0.18 + 0.47 * moonVis));

  // Crisp Moon halo + sphere shading with lunar maria crater texture
  vec2 dv = vec2((skyUv.x - 0.34) * asp, skyUv.y - moonY);
  float mDist = length(dv);
  float haloN = clamp((mDist - moonR * 0.85) / max(moonR * 3.2, 0.01), 0., 1.);
  float haloA = pow(1. - haloN, 2.4) * 0.46 * moonVis;
  col += vec3(0.75, 0.85, 0.96) * haloA;

  float discA = (1. - smoothstep(moonR * 0.88, moonR, mDist)) * moonVis;
  if(discA > 0.001){
    vec2 mUv = dv / max(moonR, 0.001);
    float limb = sqrt(max(0., 1. - dot(mUv, mUv) * 0.42));
    float cr1 = noise(mUv * 3.2 + 2.1);
    float cr2 = noise(mUv * 7.8 + 5.7);
    float maria = clamp(cr1 * 0.65 + cr2 * 0.35, 0., 1.);
    vec3 moonLit = vec3(0.95, 0.97, 1.0);
    vec3 moonShadow = vec3(0.68, 0.74, 0.82);
    vec3 moonCol = mix(moonShadow, moonLit, smoothstep(0.32, 0.72, maria)) * limb;
    col = mix(col, moonCol, discA * 0.96);
  }

  return col;
}

void main(){
  vec2 uv = vUv;
  float asp = uRes.x/uRes.y;
  float depth = max(uv.y-uHorizon, 0.);

  float z = 1./(depth*2.2+.45);
  vec2  p = vec2((uv.x-.5)*asp*z*1.5, z*10.);
  float e = .02;
  float h  = height(p, uWaveTime);
  float hy = height(p+vec2(0.,e), uWaveTime);
  float sy = clamp((hy-h)/e, -30., 30.);

  float rsx = 0., rsy = 0.;
  if(uActive > .5){
    float ee = .003;
    float r0 = ripple(uv);
    rsy = clamp((ripple(uv+vec2(0.,ee))-r0)/ee*.012, -1.2, 1.2);
    rsx = clamp((ripple(uv+vec2(ee,0.))-r0)/ee*.012, -1.2, 1.2);
  }

  float streak = sy*.035 + (h-.5)*.9;
  float amp = .25 + depth*1.5;
  vec2  d = vec2((h-.5)*.02*amp + rsx*.02, sy*.012*amp + rsy*.03);

  vec3 col;
  float isNight = step(0.5, uNight);
  float nightVis = smoothstep(0.02, 0.56, uMoon);
  float darkMul = isNight > 0.5 ? nightVis : (1. - smoothstep(.44, .94, uSunset));

  if(uv.y < uHorizon){
    if(uHasUserScene > .5){
      col = texture2D(uScene, cover(uv)).rgb * darkMul;
    } else if(isNight > 0.5){
      col = evalNightSky(uv, asp, uWaveTime, uMoon);
    } else {
      col = evalSky(uv, uSunset, asp);
    }
  } else {
    vec2 ruv = vec2(uv.x+d.x, uHorizon-depth*.5+d.y);
    ruv.y = clamp(ruv.y, 0., uHorizon-.001);
    vec3 refl;
    if(uHasUserScene > .5){
      refl = texture2D(uScene, cover(ruv)).rgb * darkMul;
    } else if(isNight > 0.5){
      refl = evalNightSky(ruv, asp, uWaveTime, uMoon);
    } else {
      refl = evalSky(ruv, uSunset, asp);
    }

    vec3 baseDeep = isNight > 0.5 ? mix(vec3(0.), vec3(0.010, 0.018, 0.032), nightVis) : vec3(.015,.012,.010);
    vec3 deep = isNight > 0.5 ? baseDeep : mix(baseDeep, vec3(0.), smoothstep(.48, .94, uSunset));
    float k = mix(.95, .7, smoothstep(0., .7, depth));
    col = mix(deep, refl, k);
    col *= (.62+streak*1.25)*1.15;
    vec3 specTint = isNight > 0.5 ? vec3(0.06, 0.085, 0.12) : vec3(.09,.07,.05);
    col += specTint * darkMul * smoothstep(.35,.75,depth) * (.55+streak*1.4) * .28;
    col *= mix(1., .5, smoothstep(.2,.7,depth));
    col *= 1. + clamp(rsy,-.6,.9)*.9;
    col += (hash(uv*uRes+fract(uWaveTime))-.5)*.018*darkMul;
    if(isNight > 0.5){
      col *= smoothstep(0.0, 0.28, uMoon);
    } else {
      col *= 1. - smoothstep(.78, .95, uSunset);
    }
  }

  gl_FragColor = vec4(max(col,0.), 1.);
}`;

const FRAG_MID = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uText;
uniform vec2  uRes;
uniform vec4  uDrops[8];
uniform float uActive;
uniform float uTime, uWaveTime, uHorizon, uTextH;
uniform float uTextScale, uTextAlpha;

${SHARED_GLSL_HELPERS}

vec4 sampleCenteredText(vec2 suv){
  float s = max(uTextScale, 0.001);
  vec2 tuv = vec2(
    0.5 + (suv.x - 0.5) / s,
    uHorizon + (suv.y - uHorizon) / s
  );
  if(tuv.x >= 0. && tuv.x <= 1. && tuv.y >= 0. && tuv.y <= 1.){
    return texture2D(uText, tuv);
  }
  return vec4(0.);
}

void main(){
  if(uTextAlpha <= 0.001){
    gl_FragColor = vec4(0.);
    return;
  }
  vec2 uv = vUv;
  float rsx = 0., rsy = 0.;
  if(uActive > .5 && uv.y > uHorizon){
    float ee = .003;
    float r0 = ripple(uv);
    rsy = clamp((ripple(uv+vec2(0.,ee))-r0)/ee*.012, -1.2, 1.2);
    rsx = clamp((ripple(uv+vec2(ee,0.))-r0)/ee*.012, -1.2, 1.2);
  }

  vec4 t = sampleCenteredText(uv);
  float ta = clamp(t.a * uTextAlpha, 0., 1.);
  vec3 outRgb = t.rgb * ta;
  float outA = ta;

  if(uv.y > uHorizon){
    float dist = uv.y - uHorizon;
    float jit = (noise(vec2(uv.y*uRes.y*.07, uWaveTime*1.1))-.5) * .012 * (.3+dist*5.);
    vec2 tuv = vec2(uv.x + jit + rsx*.03, uHorizon - dist + rsy*.03);
    vec4 r = vec4(0.);
    for(int i=-2;i<=2;i++) r += sampleCenteredText(tuv + vec2(0., float(i)*.0022));
    r /= 5.;
    float maxRefl = uTextH * max(uTextScale, 1.) * 1.3;
    float fade = 1. - smoothstep(0., maxRefl, dist);
    float slice = .65 + .35*noise(vec2(uv.y*uRes.y*.45, uWaveTime*1.5));
    float ra = clamp(r.a * uTextAlpha * fade * .75 * slice, 0., 1.);
    float rem = 1. - outA;
    outRgb += (r.rgb * .55) * ra * rem;
    outA += ra * rem;
  }

  gl_FragColor = vec4(max(outRgb, 0.), clamp(outA, 0., 1.));
}`;

const FRAG_FG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uText;
uniform vec2  uRes;
uniform vec4  uDrops[8];
uniform float uActive;
uniform float uTime, uWaveTime, uHorizon, uBaseline, uTextH;
uniform float uSplitX, uTextScale, uTextDrift, uTextAlpha;
uniform float uTwoRow, uRow1Y, uRow1H, uRow2Y, uRow2H, uBandSplit;

${SHARED_GLSL_HELPERS}

vec4 sampleBand(vec2 suv, float anchorY, float minY, float maxY){
  float s = max(uTextScale, 0.001);
  vec2 tuv = vec2(
    0.5 + (suv.x - 0.5) / s,
    anchorY + (suv.y - anchorY) / s
  );
  if(tuv.x >= 0. && tuv.x <= 1. && tuv.y >= minY && tuv.y <= maxY){
    return texture2D(uText, tuv);
  }
  return vec4(0.);
}

vec4 sampleSplitText(vec2 suv){
  float s = max(uTextScale, 0.001);
  if(suv.x < uSplitX){
    vec2 tuv = vec2(
      uSplitX + (suv.x - uSplitX + uTextDrift) / s,
      uBaseline + (suv.y - uBaseline) / s
    );
    if(tuv.x >= 0. && tuv.x < uSplitX && tuv.y >= 0. && tuv.y <= 1.){
      return texture2D(uText, tuv);
    }
    return vec4(0.);
  }
  vec2 tuv = vec2(
    uSplitX + (suv.x - uSplitX - uTextDrift) / s,
    uBaseline + (suv.y - uBaseline) / s
  );
  if(tuv.x >= uSplitX && tuv.x <= 1. && tuv.y >= 0. && tuv.y <= 1.){
    return texture2D(uText, tuv);
  }
  return vec4(0.);
}

void main(){
  if(uTextAlpha <= 0.001){
    gl_FragColor = vec4(0.);
    return;
  }
  vec2 uv = vUv;
  float reflStart = uTwoRow > 0.5 ? uRow1Y : uBaseline;
  float rsx = 0., rsy = 0.;
  if(uActive > .5 && uv.y > reflStart){
    float ee = .003;
    float r0 = ripple(uv);
    rsy = clamp((ripple(uv+vec2(0.,ee))-r0)/ee*.012, -1.2, 1.2);
    rsx = clamp((ripple(uv+vec2(ee,0.))-r0)/ee*.012, -1.2, 1.2);
  }

  if(uTwoRow > 0.5){
    vec4 t1 = sampleBand(uv, uRow1Y, 0., uBandSplit);
    vec4 t2 = sampleBand(uv, uRow2Y, uBandSplit, 1.);
    float ta = clamp((t1.a + t2.a) * uTextAlpha, 0., 1.);
    vec3 outRgb = (t1.rgb * t1.a + t2.rgb * t2.a) * uTextAlpha;
    float outA = ta;

    if(uv.y > uRow1Y && uv.y < uBandSplit){
      float dist1 = uv.y - uRow1Y;
      float jit1 = (noise(vec2(uv.y*uRes.y*.07, uWaveTime*1.1))-.5) * .012 * (.3+dist1*5.);
      vec2 tuv1 = vec2(uv.x + jit1 + rsx*.03, uRow1Y - dist1 + rsy*.03);
      vec4 r1 = vec4(0.);
      for(int i=-2;i<=2;i++) r1 += sampleBand(tuv1 + vec2(0., float(i)*.0022), uRow1Y, 0., uBandSplit);
      r1 /= 5.;
      float maxRefl1 = min(uRow1H * 1.1, max(uBandSplit - uRow1Y, 0.005));
      float fade1 = 1. - smoothstep(0., maxRefl1, dist1);
      float slice1 = .65 + .35*noise(vec2(uv.y*uRes.y*.45, uWaveTime*1.5));
      float ra1 = clamp(r1.a * uTextAlpha * fade1 * .75 * slice1, 0., 1.);
      float rem1 = 1. - outA;
      outRgb += (r1.rgb * .55) * ra1 * rem1;
      outA += ra1 * rem1;
    }

    if(uv.y > uRow2Y){
      float dist2 = uv.y - uRow2Y;
      float jit2 = (noise(vec2(uv.y*uRes.y*.07, uWaveTime*1.1))-.5) * .012 * (.3+dist2*5.);
      vec2 tuv2 = vec2(uv.x + jit2 + rsx*.03, uRow2Y - dist2 + rsy*.03);
      vec4 r2 = vec4(0.);
      for(int i=-2;i<=2;i++) r2 += sampleBand(tuv2 + vec2(0., float(i)*.0022), uRow2Y, uBandSplit, 1.);
      r2 /= 5.;
      float maxRefl2 = uRow2H * max(uTextScale, 1.) * 1.15;
      float fade2 = 1. - smoothstep(0., maxRefl2, dist2);
      float slice2 = .65 + .35*noise(vec2(uv.y*uRes.y*.45, uWaveTime*1.5));
      float ra2 = clamp(r2.a * uTextAlpha * fade2 * .75 * slice2, 0., 1.);
      float rem2 = 1. - outA;
      outRgb += (r2.rgb * .55) * ra2 * rem2;
      outA += ra2 * rem2;
    }

    gl_FragColor = vec4(max(outRgb, 0.), clamp(outA, 0., 1.));
    return;
  }

  vec4 t = sampleSplitText(uv);
  float ta = clamp(t.a * uTextAlpha, 0., 1.);
  vec3 outRgb = t.rgb * ta;
  float outA = ta;

  if(uv.y > uBaseline){
    float dist = uv.y - uBaseline;
    float jit = (noise(vec2(uv.y*uRes.y*.07, uWaveTime*1.1))-.5) * .012 * (.3+dist*5.);
    vec2 tuv = vec2(uv.x + jit + rsx*.03, uBaseline - dist + rsy*.03);
    vec4 r = vec4(0.);
    for(int i=-2;i<=2;i++) r += sampleSplitText(tuv + vec2(0., float(i)*.0022));
    r /= 5.;
    float maxRefl = uTextH * max(uTextScale, 1.) * 1.3;
    float fade = 1. - smoothstep(0., maxRefl, dist);
    float slice = .65 + .35*noise(vec2(uv.y*uRes.y*.45, uWaveTime*1.5));
    float ra = clamp(r.a * uTextAlpha * fade * .75 * slice, 0., 1.);
    float rem = 1. - outA;
    outRgb += (r.rgb * .55) * ra * rem;
    outA += ra * rem;
  }

  gl_FragColor = vec4(max(outRgb, 0.), clamp(outA, 0., 1.));
}`;

function drawScene(w: number, h: number, horizon: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  const g = c.getContext("2d")!;
  const hy = c.height * horizon;

  const sky = g.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, "#24181c");
  sky.addColorStop(0.32, "#59383c");
  sky.addColorStop(0.68, "#b85c38");
  sky.addColorStop(0.9, "#e58943");
  sky.addColorStop(1, "#f6b25e");
  g.fillStyle = sky;
  g.fillRect(0, 0, c.width, hy);

  const sunX = c.width * 0.34;
  const sunY = hy * 0.56;
  const sunR = Math.max(10, Math.min(hy * 0.135, c.width * 0.045));

  const sun = g.createRadialGradient(
    sunX,
    hy,
    0,
    sunX,
    hy,
    c.height * 0.46
  );
  sun.addColorStop(0, "rgba(255,228,176,.95)");
  sun.addColorStop(0.18, "rgba(255,190,110,.6)");
  sun.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = sun;
  g.fillRect(0, 0, c.width, hy);

  const halo = g.createRadialGradient(
    sunX,
    sunY,
    sunR * 0.85,
    sunX,
    sunY,
    sunR * 3.8
  );
  halo.addColorStop(0, "rgba(255,224,174,0.34)");
  halo.addColorStop(1, "rgba(255,190,120,0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, c.width, hy);

  const sunDisc = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
  sunDisc.addColorStop(0, "rgba(255,244,222,0.88)");
  sunDisc.addColorStop(0.78, "rgba(255,234,200,0.82)");
  sunDisc.addColorStop(0.95, "rgba(255,220,175,0.52)");
  sunDisc.addColorStop(1, "rgba(255,205,145,0)");
  g.fillStyle = sunDisc;
  g.beginPath();
  g.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#000000";
  g.fillRect(0, hy, c.width, c.height - hy);
  return c;
}

interface GlLayerHandle {
  gl: WebGLRenderingContext;
  tex: WebGLTexture | null;
  U: (name: string) => WebGLUniformLocation | null;
  destroy: () => void;
}

function initGlLayer(
  canvas: HTMLCanvasElement,
  alpha: boolean,
  fragSource: string
): GlLayerHandle | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha,
    premultipliedAlpha: true,
  });
  if (!gl || gl.isContextLost()) return null;

  const onLost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", onLost);

  const compile = (type: number, source: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) {
        const info = gl.getShaderInfoLog(sh);
        if (info) console.error("WaterHero shader error:", info);
      }
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, fragSource);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (prog) gl.deleteProgram(prog);
    canvas.removeEventListener("webglcontextlost", onLost);
    return null;
  }

  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) {
      const info = gl.getProgramInfoLog(prog);
      if (info) console.error("WaterHero link error:", info);
    }
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    canvas.removeEventListener("webglcontextlost", onLost);
    return null;
  }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const U = (name: string) => gl.getUniformLocation(prog, name);

  return {
    gl,
    tex,
    U,
    destroy: () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      if (!gl.isContextLost()) {
        if (tex) gl.deleteTexture(tex);
        if (buf) gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    },
  };
}

export default function WaterHero({
  src,
  title = ["ARC", "LEAD DESK"],
  midTitle,
  fontFamily,
  horizon = 0.27,
  baseline = 0.37,
  textScale,
  textDrift,
  textAlpha,
  midScale,
  midAlpha,
  sunsetProgress,
  moonProgress,
  variant = "sunset",
  twoRow,
  twoRowAlign = "center",
  backdropOverlay,
  middleLayer,
  className = "min-h-[100dvh]",
  children,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const bgCvs = useRef<HTMLCanvasElement>(null);
  const midCvs = useRef<HTMLCanvasElement>(null);
  const fgCvs = useRef<HTMLCanvasElement>(null);
  const leftTitle = title[0];
  const rightTitle = title[1];
  const isNight = variant === "night";

  const textScaleRef = useRef<MotionValue<number> | undefined>(textScale);
  const textDriftRef = useRef<MotionValue<number> | undefined>(textDrift);
  const textAlphaRef = useRef<MotionValue<number> | undefined>(textAlpha);
  const midScaleRef = useRef<MotionValue<number> | undefined>(midScale);
  const midAlphaRef = useRef<MotionValue<number> | undefined>(midAlpha);
  const sunsetRef = useRef<MotionValue<number> | undefined>(sunsetProgress);
  const moonRef = useRef<MotionValue<number> | undefined>(moonProgress);

  useEffect(() => {
    textScaleRef.current = textScale;
    textDriftRef.current = textDrift;
    textAlphaRef.current = textAlpha;
    midScaleRef.current = midScale;
    midAlphaRef.current = midAlpha;
    sunsetRef.current = sunsetProgress;
    moonRef.current = moonProgress;
  }, [textScale, textDrift, textAlpha, midScale, midAlpha, sunsetProgress, moonProgress]);

  useEffect(() => {
    const bgCanvas = bgCvs.current;
    const fgCanvas = fgCvs.current;
    const midCanvas = midTitle ? midCvs.current : null;
    if (!bgCanvas || !fgCanvas) return;

    const bg = initGlLayer(bgCanvas, false, FRAG_BG);
    const fg = initGlLayer(fgCanvas, true, FRAG_FG);
    const mid = midCanvas ? initGlLayer(midCanvas, true, FRAG_MID) : null;
    if (!bg || !fg || (midCanvas && !mid)) {
      bg?.destroy();
      fg?.destroy();
      mid?.destroy();
      return;
    }

    bg.gl.useProgram(bg.gl.getParameter(bg.gl.CURRENT_PROGRAM));
    bg.gl.uniform1i(bg.U("uScene"), 0);
    bg.gl.uniform1f(bg.U("uHorizon"), horizon);
    bg.gl.uniform1f(bg.U("uSunset"), 0);
    bg.gl.uniform1f(bg.U("uHasUserScene"), src ? 1 : 0);
    bg.gl.uniform1f(bg.U("uNight"), isNight ? 1 : 0);
    bg.gl.uniform1f(bg.U("uMoon"), isNight ? (moonRef.current?.get() ?? 1) : 0);

    fg.gl.useProgram(fg.gl.getParameter(fg.gl.CURRENT_PROGRAM));
    fg.gl.uniform1i(fg.U("uText"), 0);
    fg.gl.uniform1f(fg.U("uHorizon"), horizon);
    fg.gl.uniform1f(fg.U("uBaseline"), baseline);
    fg.gl.uniform1f(fg.U("uSplitX"), 0.37);
    fg.gl.uniform1f(fg.U("uTextScale"), 1);
    fg.gl.uniform1f(fg.U("uTextDrift"), 0);
    fg.gl.uniform1f(fg.U("uTextAlpha"), 1);
    fg.gl.uniform1f(fg.U("uTwoRow"), 0);
    fg.gl.uniform1f(fg.U("uRow1Y"), horizon);
    fg.gl.uniform1f(fg.U("uRow1H"), 0.12);
    fg.gl.uniform1f(fg.U("uRow2Y"), baseline);
    fg.gl.uniform1f(fg.U("uRow2H"), 0.12);
    fg.gl.uniform1f(fg.U("uBandSplit"), 0.5);

    if (mid) {
      mid.gl.useProgram(mid.gl.getParameter(mid.gl.CURRENT_PROGRAM));
      mid.gl.uniform1i(mid.U("uText"), 0);
      mid.gl.uniform1f(mid.U("uHorizon"), horizon);
      mid.gl.uniform1f(mid.U("uTextScale"), 1);
      mid.gl.uniform1f(mid.U("uTextAlpha"), 0);
    }

    let userImg: HTMLImageElement | null = null;
    let sceneAspect = 16 / 9;
    let W = 1;
    let H = 1;

    const resolveSignFont = () => {
      const computedSign = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-sign")
        .trim();
      return (
        fontFamily ||
        (computedSign
          ? `${computedSign}, Impact, sans-serif`
          : "Impact, 'Arial Narrow', sans-serif")
      );
    };

    const uploadScene = () => {
      bg.gl.activeTexture(bg.gl.TEXTURE0);
      bg.gl.bindTexture(bg.gl.TEXTURE_2D, bg.tex);
      const scale = Math.min(1, 1920 / Math.max(W, 1), 1080 / Math.max(H, 1));
      const source =
        userImg ??
        drawScene(
          Math.max(1, Math.round(W * scale)),
          Math.max(1, Math.round(H * scale)),
          horizon
        );
      const sw =
        (source as HTMLImageElement).naturalWidth ||
        (source as HTMLCanvasElement).width;
      const sh =
        (source as HTMLImageElement).naturalHeight ||
        (source as HTMLCanvasElement).height;
      sceneAspect = sw / Math.max(1, sh);
      bg.gl.texImage2D(
        bg.gl.TEXTURE_2D,
        0,
        bg.gl.RGBA,
        bg.gl.RGBA,
        bg.gl.UNSIGNED_BYTE,
        source
      );
      bg.gl.uniform1f(bg.U("uSceneAspect"), sceneAspect);
    };

    const uploadTexts = () => {
      const cssW = Math.max(bgCanvas.clientWidth, 1);
      const cssH = Math.max(bgCanvas.clientHeight, 1);
      const dpr = W / cssW;
      const resolvedFont = resolveSignFont();

      // Front Layer 3 split text ("ARC" / "LEAD DESK", or centered two-row on mobile < 768px)
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");
      if (g) {
        const isMobile =
          twoRow ??
          (cssW < 768 || window.matchMedia("(max-width: 767px)").matches);
        const topStop = isNight ? "#eff5fc" : "#fbf8f1";
        const bottomStop = isNight ? "#9eb0c4" : "#c8c4bc";

        if (isMobile) {
          g.textBaseline = "alphabetic";
          const staggered = twoRowAlign === "staggered";

          let size1: number;
          let size2: number;
          if (staggered) {
            const rawSize = Math.min(cssW * 0.24, cssH * 0.19) * dpr;
            g.font = `800 ${rawSize}px ${resolvedFont}`;
            const maxWordW = Math.max(
              g.measureText(leftTitle).width,
              g.measureText(rightTitle).width
            );
            const sharedSize =
              maxWordW > W * 0.86 && maxWordW > 0
                ? rawSize * ((W * 0.86) / maxWordW)
                : rawSize;
            size1 = sharedSize;
            size2 = sharedSize;
          } else {
            const baseSize1 = Math.min(cssW * 0.28, cssH * 0.22) * dpr;
            g.font = `800 ${baseSize1}px ${resolvedFont}`;
            const m1W = g.measureText(leftTitle).width;
            size1 =
              m1W > W * 0.92 && m1W > 0
                ? baseSize1 * ((W * 0.92) / m1W)
                : baseSize1;

            const baseSize2 = Math.min(cssW * 0.19, cssH * 0.15) * dpr;
            g.font = `800 ${baseSize2}px ${resolvedFont}`;
            const m2W = g.measureText(rightTitle).width;
            size2 =
              m2W > W * 0.92 && m2W > 0
                ? baseSize2 * ((W * 0.92) / m2W)
                : baseSize2;
          }

          g.font = `800 ${size1}px ${resolvedFont}`;
          const m1Ascent = g.measureText(leftTitle).actualBoundingBoxAscent;
          const cap1 = Math.max(m1Ascent || 0, size1 * 0.74);

          g.font = `800 ${size2}px ${resolvedFont}`;
          const m2Ascent = g.measureText(rightTitle).actualBoundingBoxAscent;
          const cap2 = Math.max(m2Ascent || 0, size2 * 0.74);

          const sharedCap = Math.max(cap1, cap2);
          const row1Cap = staggered ? sharedCap : cap1;
          const row2Cap = staggered ? sharedCap : cap2;

          const y1 = horizon * H + H * 0.036;
          const gapBelowRow1 = Math.max(row1Cap * 0.62, H * 0.058);
          const y2Top = y1 + gapBelowRow1;
          const y2 = y2Top + row2Cap;
          const bandSplitY = Math.min(y2Top - 2, (y1 + y2Top) * 0.55);

          g.font = `800 ${size1}px ${resolvedFont}`;
          g.textAlign = staggered ? "left" : "center";
          const grad1 = g.createLinearGradient(0, y1 - size1 * 0.85, 0, y1);
          grad1.addColorStop(0, topStop);
          grad1.addColorStop(1, bottomStop);
          g.fillStyle = grad1;
          g.fillText(leftTitle, W * (staggered ? 0.06 : 0.5), y1);

          g.font = `800 ${size2}px ${resolvedFont}`;
          g.textAlign = staggered ? "right" : "center";
          const grad2 = g.createLinearGradient(0, y2 - size2 * 0.85, 0, y2);
          grad2.addColorStop(0, topStop);
          grad2.addColorStop(1, bottomStop);
          g.fillStyle = grad2;
          g.fillText(rightTitle, W * (staggered ? 0.94 : 0.5), y2);

          fg.gl.activeTexture(fg.gl.TEXTURE0);
          fg.gl.bindTexture(fg.gl.TEXTURE_2D, fg.tex);
          fg.gl.texImage2D(
            fg.gl.TEXTURE_2D,
            0,
            fg.gl.RGBA,
            fg.gl.RGBA,
            fg.gl.UNSIGNED_BYTE,
            c
          );
          fg.gl.uniform1f(fg.U("uTwoRow"), 1);
          fg.gl.uniform1f(fg.U("uRow1Y"), y1 / H);
          fg.gl.uniform1f(fg.U("uRow1H"), row1Cap / H);
          fg.gl.uniform1f(fg.U("uRow2Y"), y2 / H);
          fg.gl.uniform1f(fg.U("uRow2H"), row2Cap / H);
          fg.gl.uniform1f(fg.U("uBandSplit"), bandSplitY / H);
          fg.gl.uniform1f(fg.U("uTextH"), row2Cap / H);
        } else {
          const size = Math.min(cssH * 0.19, cssW * 0.105) * dpr;
          g.font = `800 ${size}px ${resolvedFont}`;
          g.textBaseline = "alphabetic";
          const y = baseline * H;
          const grad = g.createLinearGradient(0, y - size * 0.85, 0, y);
          grad.addColorStop(0, topStop);
          grad.addColorStop(1, bottomStop);
          g.fillStyle = grad;
          const leftAnchor = 0.08;
          const rightAnchor = 0.92;
          g.textAlign = "left";
          g.fillText(leftTitle, W * leftAnchor, y);
          g.textAlign = "right";
          g.fillText(rightTitle, W * rightAnchor, y);

          const leftEnd =
            leftAnchor + g.measureText(leftTitle).width / Math.max(W, 1);
          const rightStart =
            rightAnchor - g.measureText(rightTitle).width / Math.max(W, 1);
          const splitX = Math.max(
            0.24,
            Math.min(0.65, (leftEnd + rightStart) * 0.5)
          );

          fg.gl.activeTexture(fg.gl.TEXTURE0);
          fg.gl.bindTexture(fg.gl.TEXTURE_2D, fg.tex);
          fg.gl.texImage2D(
            fg.gl.TEXTURE_2D,
            0,
            fg.gl.RGBA,
            fg.gl.RGBA,
            fg.gl.UNSIGNED_BYTE,
            c
          );
          fg.gl.uniform1f(fg.U("uTwoRow"), 0);
          fg.gl.uniform1f(fg.U("uTextH"), (size * 0.85) / H);
          fg.gl.uniform1f(fg.U("uSplitX"), splitX);
        }
      }

      // Layer 2 centered horizon-standing heading ("MORE THAN JUST A WEBSITE.")
      if (mid && midTitle) {
        const mc = document.createElement("canvas");
        mc.width = W;
        mc.height = H;
        const mg = mc.getContext("2d");
        if (mg) {
          const heightFactor = cssH < 780 ? 0.08 : 0.115;
          const widthFactor = cssH < 780 ? 0.084 : 0.095;
          const baseSize = Math.min(cssH * heightFactor, cssW * widthFactor) * dpr;
          mg.font = `800 ${baseSize}px ${resolvedFont}`;
          const measuredW = mg.measureText(midTitle).width;
          const maxW = W * 0.9;
          const midSize =
            measuredW > maxW && measuredW > 0
              ? baseSize * (maxW / measuredW)
              : baseSize;

          mg.font = `800 ${midSize}px ${resolvedFont}`;
          mg.textBaseline = "alphabetic";
          mg.textAlign = "center";
          const hyText = horizon * H;
          const mGrad = mg.createLinearGradient(
            0,
            hyText - midSize * 0.85,
            0,
            hyText
          );
          mGrad.addColorStop(0, "#fbf8f1");
          mGrad.addColorStop(1, "#c8c4bc");
          mg.fillStyle = mGrad;
          mg.fillText(midTitle, W * 0.5, hyText);

          mid.gl.activeTexture(mid.gl.TEXTURE0);
          mid.gl.bindTexture(mid.gl.TEXTURE_2D, mid.tex);
          mid.gl.texImage2D(
            mid.gl.TEXTURE_2D,
            0,
            mid.gl.RGBA,
            mid.gl.RGBA,
            mid.gl.UNSIGNED_BYTE,
            mc
          );
          mid.gl.uniform1f(mid.U("uTextH"), (midSize * 0.85) / H);
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = Math.max(1, Math.floor(bgCanvas.clientWidth * dpr));
      H = Math.max(1, Math.floor(bgCanvas.clientHeight * dpr));
      bgCanvas.width = W;
      bgCanvas.height = H;
      fgCanvas.width = W;
      fgCanvas.height = H;

      bg.gl.viewport(0, 0, W, H);
      bg.gl.uniform2f(bg.U("uRes"), W, H);
      fg.gl.viewport(0, 0, W, H);
      fg.gl.uniform2f(fg.U("uRes"), W, H);

      if (mid && midCanvas) {
        midCanvas.width = W;
        midCanvas.height = H;
        mid.gl.viewport(0, 0, W, H);
        mid.gl.uniform2f(mid.U("uRes"), W, H);
      }

      uploadScene();
      uploadTexts();
    };

    if (src) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        userImg = img;
        uploadScene();
      };
      img.src = src;
    }

    const N = 8;
    const drops = new Float32Array(N * 4);
    let next = 0;
    let tNow = 0;
    let lastSpawn = 0;
    let lastX = -1;
    let lastY = -1;

    const toPlane = (mx: number, my: number): [number, number] => {
      const zd = 1 / (Math.max(my - horizon, 0) + 0.06);
      return [(mx - 0.5) * (W / H) * zd, zd];
    };
    const spawn = (mx: number, my: number, strength: number) => {
      if (my < horizon + 0.015) return;
      const [qx, qy] = toPlane(mx, my);
      drops.set([qx, qy, tNow, strength], (next++ % N) * 4);
    };
    const uvOf = (e: PointerEvent) => {
      const r = bgCanvas.getBoundingClientRect();
      return {
        mx: (e.clientX - r.left) / Math.max(r.width, 1),
        my: (e.clientY - r.top) / Math.max(r.height, 1),
        r,
      };
    };
    const onMove = (e: PointerEvent) => {
      const { mx, my, r } = uvOf(e);
      if (mx < 0 || mx > 1 || my < 0 || my > 1) return;
      if (lastX < 0) {
        lastX = mx;
        lastY = my;
        return;
      }
      const px = Math.hypot((mx - lastX) * r.width, (my - lastY) * r.height);
      const now = performance.now();
      if (px > 18 && now - lastSpawn > 90) {
        spawn(mx, my, Math.min(0.35 + px / 220, 0.9));
        lastSpawn = now;
        lastX = mx;
        lastY = my;
      }
    };
    const onDown = (e: PointerEvent) => {
      const { mx, my } = uvOf(e);
      if (mx < 0 || mx > 1 || my < 0 || my > 1) return;
      spawn(mx, my, 1);
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerdown", onDown);
    }

    let raf = 0;
    let visible = true;
    const start = performance.now();
    let prevNow = start;
    let prevScale = textScaleRef.current?.get() ?? 1;
    let prevSunset = sunsetRef.current?.get() ?? 0;
    let prevMoon = moonRef.current?.get() ?? 1;
    let waveTime = reduce ? 4 : 0;
    let waveBoost = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;
      tNow = reduce ? 4 : (now - start) / 1000;

      const curScale = reduce ? 1 : (textScaleRef.current?.get() ?? 1);
      const curDrift = reduce ? 0 : (textDriftRef.current?.get() ?? 0);
      const curAlpha = reduce ? 1 : (textAlphaRef.current?.get() ?? 1);
      const curMidScale = reduce ? 1 : (midScaleRef.current?.get() ?? 1);
      const curMidAlpha = reduce ? 0 : (midAlphaRef.current?.get() ?? 0);
      const curSunset = reduce ? 0 : (sunsetRef.current?.get() ?? 0);
      const curMoon = !isNight ? 0 : reduce ? 1 : (moonRef.current?.get() ?? 1);

      const scaleDelta = Math.abs(curScale - prevScale);
      const sunsetDelta = Math.abs(curSunset - prevSunset);
      const moonDelta = Math.abs(curMoon - prevMoon);
      prevScale = curScale;
      prevSunset = curSunset;
      prevMoon = curMoon;
      const targetBoost = Math.min(
        0.85,
        (scaleDelta + sunsetDelta * 2 + moonDelta * 2) * 26
      );
      waveBoost += (targetBoost - waveBoost) * Math.min(1, dt * 8);
      if (!reduce) {
        waveTime += dt * (1 + waveBoost);
      }

      let active = 0;
      for (let i = 0; i < N; i++) {
        if (drops[i * 4 + 3] > 0 && tNow - drops[i * 4 + 2] < 4.5) active++;
      }

      bg.gl.uniform1f(bg.U("uTime"), tNow);
      bg.gl.uniform1f(bg.U("uWaveTime"), waveTime);
      bg.gl.uniform1f(bg.U("uActive"), active);
      bg.gl.uniform1f(bg.U("uSunset"), curSunset);
      bg.gl.uniform1f(bg.U("uMoon"), curMoon);
      bg.gl.uniform4fv(bg.U("uDrops"), drops);
      bg.gl.drawArrays(bg.gl.TRIANGLES, 0, 3);

      if (mid) {
        mid.gl.clearColor(0, 0, 0, 0);
        mid.gl.clear(mid.gl.COLOR_BUFFER_BIT);
        if (curMidAlpha > 0.001) {
          mid.gl.uniform1f(mid.U("uTime"), tNow);
          mid.gl.uniform1f(mid.U("uWaveTime"), waveTime);
          mid.gl.uniform1f(mid.U("uActive"), active);
          mid.gl.uniform1f(mid.U("uTextScale"), curMidScale);
          mid.gl.uniform1f(mid.U("uTextAlpha"), curMidAlpha);
          mid.gl.uniform4fv(mid.U("uDrops"), drops);
          mid.gl.drawArrays(mid.gl.TRIANGLES, 0, 3);
        }
      }

      fg.gl.clearColor(0, 0, 0, 0);
      fg.gl.clear(fg.gl.COLOR_BUFFER_BIT);
      if (curAlpha > 0.001) {
        fg.gl.uniform1f(fg.U("uTime"), tNow);
        fg.gl.uniform1f(fg.U("uWaveTime"), waveTime);
        fg.gl.uniform1f(fg.U("uActive"), active);
        fg.gl.uniform1f(fg.U("uTextScale"), curScale);
        fg.gl.uniform1f(fg.U("uTextDrift"), curDrift);
        fg.gl.uniform1f(fg.U("uTextAlpha"), curAlpha);
        fg.gl.uniform4fv(fg.U("uDrops"), drops);
        fg.gl.drawArrays(fg.gl.TRIANGLES, 0, 3);
      }

      if (reduce) cancelAnimationFrame(raf);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(bgCanvas);
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(bgCanvas);

    let activeEffect = true;
    document.fonts.ready.then(() => {
      if (activeEffect) resize();
    });
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      activeEffect = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      bg.destroy();
      mid?.destroy();
      fg.destroy();
    };
  }, [src, leftTitle, rightTitle, midTitle, fontFamily, horizon, baseline, isNight, twoRow, twoRowAlign]);

  return (
    <div
      ref={wrap}
      className={`relative w-full overflow-hidden bg-black ${className}`}
      style={{
        backgroundImage: isNight
          ? "radial-gradient(ellipse 65% 32% at 34% 28%, rgba(190,218,255,0.22), transparent 70%), linear-gradient(180deg, #050a14 0%, #000000 52%)"
          : "radial-gradient(ellipse 65% 32% at 34% 28%, rgba(246,178,94,0.34), transparent 70%), linear-gradient(180deg, #24181c 0%, #000000 50%)",
      }}
    >
      {/* Layer 1 (Back): Fixed sky & ocean water */}
      <canvas
        ref={bgCvs}
        aria-hidden="true"
        className="absolute inset-0 z-0 block w-full h-full"
      />
      {backdropOverlay}

      {/* Layer 2 (Middle): Horizon heading with water reflection & cards */}
      {midTitle && (
        <canvas
          ref={midCvs}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 block w-full h-full"
        />
      )}
      {middleLayer}

      {/* Layer 3 (Front): "ARC" & "LEAD DESK" + reflection & foreground copy */}
      <canvas
        ref={fgCvs}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 block w-full h-full"
      />
      {!isNight && (
        <h1 className="sr-only">
          {leftTitle} {rightTitle}
        </h1>
      )}
      <div className="relative z-30 min-h-[100svh] md:min-h-[100dvh] flex flex-col justify-end pointer-events-none">
        {children}
      </div>
    </div>
  );
}
