const NOISE = /* glsl */ `
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+17.1; a*=.5; } return s; }`;

/** Places a quad in CSS pixels, measured from the top left of the canvas. */
export const QUAD_VERTEX = /* glsl */ `#version 300 es
in vec2 a; uniform vec4 uR,uV; uniform vec2 uSize; out vec2 v;
void main(){ v=uV.xy+a*uV.zw; vec2 p=uR.xy+a*uR.zw; gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.); }`;

/**
 * One picture, tall or wide: sky, the far bank with the Srirangam tower, water, and a flat stone
 * landing near the viewer. Drawn here in code, or taken from four paintings of the same place.
 * `q` is the place in the picture (0..1, from the top left); `p` is measured in picture widths,
 * sideways from the middle and up from the far bank.
 */
export const SCENE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uLandTex,uKolam,uMask,uA,uB;
uniform float uT, uAspect, uHorizon, uLanding, uPainted, uBlend;
uniform vec2 uTilt;
uniform vec3 uS0,uS1,uS2,uS3,uWater,uHaze,uLand,uNear,uSunC;
uniform vec4 uSun;    // x, height, radius, strength
uniform vec4 uMoon;   // x, height, radius, strength
uniform float uPhase,uStars,uMist,uWin,uQuiet,uKolamA;
uniform vec4 uKolamR; // centre x and depth on the stone, half size, tip glow
uniform vec4 uRip[6]; // x, depth, age, strength
${NOISE}
vec3 ramp(float e){
  float t=e/(uHorizon*uAspect);
  vec3 c=mix(uS3,uS2,smoothstep(0.,.24,t));
  c=mix(c,uS1,smoothstep(.18,.60,t));
  return mix(c,uS0,smoothstep(.5,1.05,t));
}
vec3 stars(vec2 p){
  vec2 g=p*vec2(120.); vec2 id=floor(g); float r=h1(id+3.7);
  vec2 q=fract(g)-.5-(vec2(h1(id),h1(id+9.1))-.5)*.6;
  float tw=.65+.35*sin(uT*(1.+r*3.)+r*60.);
  return step(.955,r)*smoothstep(.15*(.45+h1(id+2.)),0.,length(q))*tw*vec3(1.,.95,.86);
}
// Sun, moon and stars are always drawn, also over the paintings, so they are always true.
vec3 heaven(vec3 c, vec2 s, float e, float open){
  if(uStars>.01) c+=stars(s)*uStars*smoothstep(.03,.2,e)*open;
  vec2 sd=s-uSun.xy; float r=length(sd);
  c+=uSunC*uSun.w*(.26*exp(-r*r/.006)+.17*exp(-r/.14))*(1.15-.6*c)*mix(.5,1.,open);
  c=mix(c,max(mix(uSunC,vec3(1.),.6)*1.05,c),uSun.w*smoothstep(uSun.z,uSun.z*.88,r)*open);
  if(uMoon.w>.01){
    vec2 m=(s-uMoon.xy)/uMoon.z; float mr=length(m);
    float z=sqrt(max(0.,1.-mr*mr)); float ph=uPhase*6.28318;
    float lit=smoothstep(-.06,.14,dot(vec3(m.x,m.y,z),vec3(sin(ph),0.,-cos(ph))));
    vec3 mc=vec3(1.,.965,.88)*(1.-.30*smoothstep(.42,.72,fbm(m*1.9+7.3)));
    c=mix(c,mix(c*1.12,mc,lit),smoothstep(1.,.92,mr)*uMoon.w*open);
    c+=vec3(.75,.80,.95)*uMoon.w*(.5-.5*cos(ph))*(.20*exp(-mr*mr/14.)+.10*exp(-mr/9.))*open;
  }
  return c;
}
vec3 above(vec2 p){
  float e=max(p.y,0.);
  vec2 s=p; s.x+=uTilt.x*.008;
  float paint=fbm(vec2(s.x*7.,e*26.)+4.)*.6+fbm(s*31.)*.4;
  vec3 c=ramp(e+(paint-.5)*.055);
  float warp=fbm(s*vec2(3.4,14.)+uT*.006);
  float cl=fbm(vec2(s.x*1.7+uT*.007+warp*.8,e*19.+warp*2.2));
  float band=smoothstep(0.,.07,e)*smoothstep(.66,.18,e);
  float puff=smoothstep(.52,.86,cl)*band;
  c=mix(c,mix(uS3,uS2,.3)*1.08,puff*.5);
  c+=uSunC*uSun.w*puff*.12*exp(-abs(s.x-uSun.x)*2.4);
  c*=.90+.20*paint;
  c=heaven(c,s,e,1.);
  // far bank: r = distance, g = lit openings, b = carving, a = shape
  vec2 l=p; l.x+=uTilt.x*.018;
  if(l.y<.48&&l.y>-.002){
    vec2 uv=vec2(l.x+.5,1.-l.y/.48);
    vec4 L=texture(uLandTex,vec2(1.-abs(1.-mod(uv.x+2.,2.)),uv.y));
    if(L.a>.004){
      vec3 T=L.rgb/max(L.a,.004);
      float up=clamp(l.y/.34,0.,1.);
      vec3 base=mix(uLand,uHaze,T.r*.66);
      base*=(.66+.68*T.b)*(.86+.28*fbm(vec2(l.x*150.,l.y*170.)));
      float side=sign(uSun.x-l.x);
      float rim=texture(uLandTex,vec2(1.-abs(1.-mod(uv.x+side*.004+2.,2.)),uv.y-.006)).a;
      base+=uSunC*uSun.w*((1.-rim)*.75+T.b*.13)*exp(-abs(uSun.x-l.x)*1.3);
      base+=vec3(1.,.66,.26)*T.g*uWin*1.5;
      base=mix(base,uHaze,mix(.46,.03,smoothstep(0.,.55,up))*(.45+uMist*.6));
      c=mix(c,base,L.a);
    }
  }
  return c;
}
vec3 painting(vec2 q){
  return mix(texture(uA,q).rgb,texture(uB,q).rgb,uBlend);
}
void main(){
  vec2 q=v;
  vec2 p=vec2(q.x-.5,(uHorizon-q.y)*uAspect);
  float edge=(uLanding-uHorizon)*uAspect;       // how far below the horizon the stone begins
  float d=-p.y;
  vec3 c;
  vec3 mask=uPainted>.5?texture(uMask,q).rgb:vec3(0.); // sky, water, stone
  vec2 push=vec2(0.);
  float isWater=uPainted>.5?mask.g:step(0.,d)*step(d,edge);
  float n1=0.,n2=0.;
  if(isWater>.01){
    float per=1./(max(d,0.)+.02);
    vec2 w=vec2(p.x*per*.55,per*1.15);
    float fl=uT*.055;
    n1=ns(vec2(w.x*3.2,w.y*9.+fl*9.))-.5;
    n2=ns(vec2(w.x*8.+4.,w.y*23.-fl*14.))-.5;
    for(int i=0;i<6;i++){
      vec4 R=uRip[i]; if(R.w<=0.) continue;
      vec2 k=vec2(p.x-R.x,(d-R.y)*2.6); float rr=length(k)+1e-4;
      push+=k/rr*sin((rr-R.z*.11)*120.)*exp(-abs(rr-R.z*.11)*26.)*R.w*.02;
    }
  }
  float amp=smoothstep(0.,.06,d);
  if(uPainted>.5){
    vec2 slip=vec2(n1*.010+n2*.006,(n1*.008+n2*.004)/uAspect)*amp+push*.7;
    c=painting(q+slip*isWater);
    c=heaven(c,vec2(p.x,p.y),max(p.y,0.),mask.r);
    float gm=exp(-pow((p.x-uMoon.x+n1*.03)/(.02+d*.18),2.));
    c+=isWater*vec3(.85,.88,1.)*uMoon.w*(.5-.5*cos(uPhase*6.28318))*gm*smoothstep(.05,.3,n2+n1*.5)*.6;
    c+=isWater*uSunC*uSun.w*exp(-pow((p.x-uSun.x)/(.03+d*.3),2.))*smoothstep(.12,.34,n2+n1*.5)*.5;
    c+=length(push)*vec3(2.2,2.1,1.8);
  } else if(p.y>0.) c=above(p);
  else if(d<edge){
    vec2 r=vec2(p.x+(n1*.030+n2*.018)*amp+push.x,d*1.02+(n1*.05+n2*.026)*amp+push.y);
    r.y=max(r.y,.0008);
    vec3 rf=mix(above(r),ramp(r.y),.16+.3*smoothstep(0.,edge,d));
    float stroke=fbm(vec2(p.x*9.+n1*.5+uT*.012,d*64.-uT*.05));
    c=mix(uWater*(.62+.8*stroke),rf*(.76+.48*stroke),mix(.94,.6,smoothstep(0.,edge,d)));
    float gs=exp(-pow((p.x-uSun.x+n1*.04)/(.024+d*.24),2.));
    c+=uSunC*uSun.w*gs*(.10+.95*smoothstep(.52,.78,stroke+n2*.4));
    float gm=exp(-pow((p.x-uMoon.x+n1*.03)/(.02+d*.18),2.));
    c+=vec3(.85,.88,1.)*uMoon.w*(.5-.5*cos(uPhase*6.28318))*gm*smoothstep(.5,.74,stroke+n2*.4)*.6;
    c*=1.-.18*smoothstep(.1,.42,n2+n1*.6)*smoothstep(.03,.2,d);
    c+=length(push)*vec3(2.2,2.1,1.8);
    c*=1.-.45*smoothstep(edge-.016,edge,d);
  } else {
    // the landing: worn granite slabs in true perspective, a little wet
    float z=1./d; vec2 f=vec2(p.x*z,z);
    float row=floor(f.y*2.3);
    vec2 g=vec2(f.x*.92+h1(vec2(row,3.))*1.7,f.y*2.3);
    vec2 cell=floor(g), at=fract(g);
    float fw=clamp(d*1.1,.1,1.);
    float joint=smoothstep(0.,.05/fw,min(min(at.x,1.-at.x)*1.7,min(at.y,1.-at.y)));
    float tone=.86+.22*h1(cell+5.);
    float speck=ns(f*vec2(70.,60.))*.5+ns(f*vec2(170.,130.))*.5;
    float wear=fbm(f*vec2(2.6,3.4));
    vec3 stone=uNear*vec3(.47,.455,.43)*tone*(.70+.36*speck+.34*(wear-.4));
    stone*=mix(.52,1.,joint);
    vec2 m=vec2(p.x+(speck-.5)*.03,edge*.3+(d-edge)*1.5);
    float wet=smoothstep(.42,.72,wear)*.5+.14;
    c=mix(stone,ramp(m.y+.03)*.92,wet*smoothstep(edge+.5,edge,d));
    c+=uSunC*uSun.w*exp(-pow((p.x-uSun.x)/(.16+d*.3),2.))*wet*.42;
    float lip=d-edge;
    c=mix(uNear*.62+uSunC*uSun.w*.1,c,smoothstep(0.,.007,lip));
    c*=.62+.38*smoothstep(.0,.05,lip+.02);
  }
  // rice flour on the stone: flat, never painted, growing from the fingertips
  if(uKolamA>.001&&d>edge*1.02){
    float z=1./d; vec2 f=vec2(p.x*z,z);
    vec2 k=vec2(f.x-uKolamR.x,uKolamR.y-f.y)/uKolamR.z*.5+.5;
    if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){
      float a=texture(uKolam,vec2(k.x,k.y)).a;
      float grain=.72+.42*ns(f*vec2(150.,120.));
      vec3 flour=mix(uNear*1.12,vec3(1.,.93,.80)*1.05,uWin*.5)+uSunC*uSun.w*.10;
      c=mix(c,flour,clamp(a*grain*uKolamA,0.,1.));
    }
  }
  float m1=fbm(vec2(p.x*4.6+uT*.014,p.y*22.-uT*.008));
  float m2=fbm(vec2(p.x*9.-uT*.02,p.y*38.+3.));
  float mb=exp(-pow((p.y+.004)/.030,2.))*(.3+m1)+exp(-pow((p.y+.04)/.05,2.))*(m2-.1)*.6;
  c=mix(c,uHaze*(.92+.2*m1),clamp(mb*uMist*mix(1.,.55,uPainted),0.,.9));
  float g=dot(c,vec3(.3,.5,.2));
  c=mix(c,vec3(g)*vec3(.86,.9,1.)*.72,uQuiet*.62);
  c+=(h1(gl_FragCoord.xy)-.5)*.022;
  vec2 e=v-.5; c*=1.-dot(e,e)*.22;
  o=vec4(clamp(c,0.,1.),1.);
}`;

/** Lamps, flames, glows, reflections, smoke and floating flowers. */
export const SPRITE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uTex; uniform int uK; uniform float uT,uA,uSeed; uniform vec3 uC;
${NOISE}
void main(){
  if(uK==0){ vec4 t=texture(uTex,v); o=vec4(t.rgb*uC*uA,t.a*uA); }
  else if(uK==1){
    vec2 p=(v-vec2(.5,1.))*vec2(2.,-1.); float sw=ns(vec2(uT*2.6+uSeed*9.,uSeed))-.5;
    p.x-=sw*.55*p.y*p.y; float y=p.y;
    float w=.54*pow(max(y,0.)+.02,.42)*pow(max(1.-y,0.),.85);
    float f=smoothstep(w,w*.35,abs(p.x)); float core=smoothstep(w*.75,0.,abs(p.x))*smoothstep(0.,.16,y)*smoothstep(.92,.3,y);
    vec3 c=mix(vec3(1.,.42,.08),vec3(1.,.80,.36),smoothstep(.9,.25,y)); c=mix(c,vec3(1.,.97,.82),core);
    float al=f*smoothstep(-.01,.07,y); o=vec4(c*al,al*.86)*uA; }
  else if(uK==6){ vec4 t=texture(uTex,v); o=vec4(t.rgb*uC,t.a)*uA*smoothstep(.55,1.,v.y); }
  else if(uK==5){ float r=length((v-.5)*2.); o=vec4(uC,1.)*smoothstep(1.,.1,r)*uA; }
  else if(uK==2){ float r=length(v-.5)*2.; o=vec4(uC*pow(max(0.,1.-r),2.4)*uA,0.); }
  else if(uK==3){
    float y=v.y; float n=ns(vec2(uSeed*7.+v.x*2.,y*15.-uT*1.5)); float n2=ns(vec2(v.x*3.+uSeed,y*34.-uT*2.4));
    float w=mix(.10,.36,y)*(.45+n); float x=abs(v.x-.5+(n2-.5)*.16);
    float s=smoothstep(w,w*.2,x)*smoothstep(.34,.66,n+.30*(1.-y))*pow(1.-y,1.25); o=vec4(uC*s*uA,0.); }
  else {
    float y=1.-v.y; float c=.5+(ns(vec2(y*3.-uT*.55,uSeed*5.))-.5)*.75*y;
    float w=.02+.12*y; float s=smoothstep(w,0.,abs(v.x-c))*smoothstep(0.,.08,y)*pow(1.-y,1.2)*(.5+.6*ns(vec2(v.x*8.,y*6.-uT*.8)));
    o=vec4(uC*s*uA,s*uA); }
}`;
