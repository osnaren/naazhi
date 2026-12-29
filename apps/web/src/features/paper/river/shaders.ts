const NOISE = /* glsl */ `
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+17.1; a*=.5; } return s; }`;

/** Places a quad in CSS pixels, measured from the top left of the canvas. */
export const QUAD_VERTEX = /* glsl */ `#version 300 es
in vec2 a; uniform vec4 uR,uV; uniform vec2 uSize; out vec2 v;
void main(){ v=uV.xy+a*uV.zw; vec2 p=uR.xy+a*uR.zw; gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.); }`;

/** Sky, far bank, water and mist. Everything is measured in scene widths from the horizon. */
export const SCENE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uLandTex;
uniform float uT, uAspect, uHorizon, uWidth, uCentre;
uniform vec2 uTilt;
uniform vec3 uS0,uS1,uS2,uS3,uWater,uHaze,uLand,uSunC;
uniform vec4 uSun;    // x, y above horizon, radius, strength
uniform vec4 uMoon;   // x, y above horizon, radius, strength
uniform float uPhase,uStars,uMist,uWin,uQuiet;
uniform vec4 uRip[6]; // x, depth, age, strength
${NOISE}
vec3 ramp(float e){
  float t=e/.62;
  vec3 c=mix(uS3,uS2,smoothstep(0.,.22,t));
  c=mix(c,uS1,smoothstep(.16,.55,t));
  return mix(c,uS0,smoothstep(.46,1.05,t));
}
vec3 stars(vec2 p){
  vec2 g=p*vec2(120.); vec2 id=floor(g); float r=h1(id+3.7);
  vec2 q=fract(g)-.5-(vec2(h1(id),h1(id+9.1))-.5)*.6;
  float tw=.65+.35*sin(uT*(1.+r*3.)+r*60.);
  return step(.955,r)*smoothstep(.15*(.45+h1(id+2.)),0.,length(q))*tw*vec3(1.,.95,.86);
}
vec3 above(vec2 p){ // p.y: height above the horizon
  float e=max(p.y,0.);
  vec2 s=p; s.x+=uTilt.x*.012;
  float paint=fbm(vec2(s.x*7.,e*26.)+4.)*.6+fbm(s*31.)*.4;
  vec3 c=ramp(e+(paint-.5)*.055);
  float warp=fbm(s*vec2(5.,16.)+uT*.006);
  float cl=fbm(vec2(s.x*2.7+uT*.007+warp*.7,e*17.+warp*2.4));
  float band=smoothstep(.0,.07,e)*smoothstep(.62,.16,e);
  float puff=smoothstep(.5,.86,cl)*band;
  c=mix(c,mix(uS3,uS2,.3)*1.08,puff*.5);
  c+=uSunC*uSun.w*puff*.10*exp(-abs(s.x-uSun.x)*2.4);
  c*=.90+.20*paint;
  if(uStars>.01) c+=stars(s)*uStars*smoothstep(.03,.2,e);
  vec2 sd=s-uSun.xy; float r=length(sd);
  c+=uSunC*uSun.w*(.26*exp(-r*r/.006)+.17*exp(-r/.14))*(1.15-.6*c);
  c=mix(c,max(mix(uSunC,vec3(1.),.6)*1.05,c),uSun.w*smoothstep(uSun.z,uSun.z*.88,r+(paint-.5)*.006));
  if(uMoon.w>.01){
    vec2 m=(s-uMoon.xy)/uMoon.z; float mr=length(m);
    float z=sqrt(max(0.,1.-mr*mr)); float ph=uPhase*6.28318;
    float lit=smoothstep(-.06,.14,dot(vec3(m.x,m.y,z),vec3(sin(ph),0.,-cos(ph))));
    vec3 mc=vec3(1.,.965,.88)*(1.-.30*smoothstep(.42,.72,fbm(m*1.9+7.3)));
    c=mix(c,mix(c*1.12,mc,lit),smoothstep(1.,.92,mr)*uMoon.w);
    c+=vec3(.75,.80,.95)*uMoon.w*(.5-.5*cos(ph))*(.20*exp(-mr*mr/14.)+.10*exp(-mr/9.));
  }
  // far bank: r = near to far, g = lit windows, a = shape
  vec2 l=p; l.x+=uTilt.x*.03;
  vec2 uv=vec2(l.x+.5,1.-l.y/.40);
  if(l.y<.40&&l.y>-.002){
    vec4 L=texture(uLandTex,vec2(abs(mod(uv.x+1.,2.)-1.),uv.y));
    float up=clamp(l.y/.30,0.,1.);
    vec3 base=mix(uLand,uHaze,L.r*.62);
    base*=.82+.40*fbm(vec2(l.x*90.,l.y*120.));
    float rim=texture(uLandTex,vec2(abs(mod(uv.x+sign(uSun.x-l.x)*.003+1.,2.)-1.),uv.y-.012)).a;
    base+=uSunC*uSun.w*(1.-rim)*.42*exp(-abs(uSun.x-l.x)*2.);
    base+=vec3(1.,.66,.26)*L.g*uWin*1.5;
    base=mix(base,uHaze,mix(.40,.05,smoothstep(0.,.5,up))*(.45+uMist*.6));
    c=mix(c,base,L.a);
  }
  return c;
}
void main(){
  vec2 p=vec2(uCentre+(v.x-.5)*uWidth,(uHorizon-v.y)*uWidth*uAspect);
  vec3 c;
  if(p.y>0.) c=above(p);
  else{
    float d=-p.y, per=1./(d+.02);
    vec2 w=vec2(p.x*per*.55+uTilt.x*.3,per*1.15);
    float fl=uT*.055;
    float n1=ns(vec2(w.x*3.2,w.y*9.+fl*9.))-.5;
    float n2=ns(vec2(w.x*8.+4.,w.y*23.-fl*14.))-.5;
    float amp=smoothstep(0.,.08,d);
    vec2 push=vec2(0.);
    for(int i=0;i<6;i++){
      vec4 R=uRip[i]; if(R.w<=0.) continue;
      vec2 q=vec2(p.x-R.x,(d-R.y)*2.6); float rr=length(q)+1e-4;
      float ring=sin((rr-R.z*.11)*120.)*exp(-abs(rr-R.z*.11)*26.)*R.w;
      push+=q/rr*ring*.02;
    }
    vec2 r=vec2(p.x+(n1*.034+n2*.02)*amp+push.x,d*.92+(n1*.05+n2*.026)*amp+push.y);
    r.y=max(r.y,.0008);
    vec3 rf=mix(above(r),ramp(r.y),.22+.32*smoothstep(0.,.35,d));
    float stroke=fbm(vec2(p.x*9.+n1*.5+uT*.012,d*64.-uT*.05));
    float fre=mix(.94,.46,smoothstep(0.,.5,d));
    c=mix(uWater*(.62+.8*stroke),rf*(.76+.48*stroke),fre);
    float gs=exp(-pow((p.x-uSun.x+n1*.04)/(.024+d*.24),2.));
    c+=uSunC*uSun.w*gs*(.10+.95*smoothstep(.52,.78,stroke+n2*.4))*smoothstep(.46,.02,d);
    float gm=exp(-pow((p.x-uMoon.x+n1*.03)/(.02+d*.18),2.));
    c+=vec3(.85,.88,1.)*uMoon.w*(.5-.5*cos(uPhase*6.28318))*gm*smoothstep(.5,.74,stroke+n2*.4)*.6;
    c*=1.-.18*smoothstep(.1,.42,n2+n1*.6)*smoothstep(.03,.24,d);
    c+=length(push)*vec3(2.2,2.1,1.8);
  }
  float m1=fbm(vec2(p.x*4.6+uT*.014,p.y*22.-uT*.008));
  float m2=fbm(vec2(p.x*9.-uT*.02,p.y*38.+3.));
  float mb=exp(-pow((p.y+.006)/.036,2.))*(.3+m1)+exp(-pow((p.y+.05)/.06,2.))*(m2-.1)*.7;
  c=mix(c,uHaze*(.92+.2*m1),clamp(mb*uMist,0.,.92));
  float g=dot(c,vec3(.3,.5,.2));
  c=mix(c,vec3(g)*vec3(.86,.9,1.)*.72,uQuiet*.62);
  c+=(h1(gl_FragCoord.xy)-.5)*.022;
  vec2 q=v-.5; c*=1.-dot(q,q)*.26;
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
