// Draws a photo as a real 3D space using its depth map, moves the leaves, and lights the garden at night.
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;
uniform sampler2D A,Am,An,B,Bm,Bn,Gl;uniform float glow,sweep,nightB,seen,hz,arB,lampB;uniform vec4 sol;uniform vec2 sa,fa,sb,fb,ca,cb,mouse;uniform float wa,wb,mixT,night,on,time,arA;uniform vec4 lamp[9];
vec2 dive(sampler2D m,vec2 p,vec2 s,vec2 f,vec2 c,float w,out float dep){
  vec2 q=f+(p-.5)*s; q=c+(q-c)*.93; float st=1./STEPS.; float prev=1.,pd=0.; vec2 u=q; dep=0.;
  for(int i=0;i<STEPS;i++){
    float d=1.-float(i)*st; u=c+(q-c)*(1.-w*d)+mouse*(d-.3); float h=texture2D(m,u).r;
    if(h>=d){ float a=h-d,b=max(prev-pd,0.0001); d=mix(d,prev,a/(a+b)); u=c+(q-c)*(1.-w*d)+mouse*(d-.3); dep=d; return u; }
    prev=d; pd=h;
  }
  return u;
}
vec2 wind(sampler2D m,vec2 u){ // leaves move, stone does not
  float g=texture2D(m,u).b; float gust=.55+.45*sin(time*.37+u.x*5.);
  return u+vec2(sin(time*1.7+u.y*34.+u.x*21.),.45*cos(time*1.3+u.x*41.))*.00115*g*gust;
}
#if LIGHT
// The same walk, for photos with a hidden layer. Where the way goes past the edge of something near and on behind it, the picture must not be
// stretched across the gap: it goes on until it meets the ground behind, or the hidden layer (map.b), which has the near things taken out.
// .z = distance, .w = 1 on the hidden layer
vec4 dive2(sampler2D m,vec2 p,vec2 s,vec2 f,vec2 c,float w){
  vec2 q=f+(p-.5)*s,g,e1; q=c+(q-c)*.93; g=q-c; e1=g*w-mouse; e1*=.0011/max(length(e1),.0001); float n=clamp(ceil(length(g*w-mouse)*170.),8.,STEPS.),st=1./n,prev=1.,pb=0.,d=1.,behind=0.; // short ways need fewer steps
  for(int i=0;i<=STEPS;i++){ if(float(i)>n+.5) break;
    d=max(0.,1.-float(i)*st); vec3 k=texture2D(m,c+g*(1.-w*d)+mouse*(d-.3)).rgb;
    if(k.r<d) behind=0.;
    else if(behind<.5){ float lo=prev,hi=d,h=k.r;
      for(int j=0;j<6;j++){ float e=.5*(lo+hi),t=texture2D(m,c+g*(1.-w*e)+mouse*(e-.3)).r; if(t>=e){hi=e;h=t;}else lo=e; }
      vec2 u=c+g*(1.-w*hi)+mouse*(hi-.3); if(i==0||max(h-texture2D(m,u-e1).r,texture2D(m,u+e1).r-h)<.05) return vec4(c+g*(1.-w*hi)+mouse*(hi-.3),hi,0.);
      behind=1.; }
    if(behind>.5&&k.b>=d){ float a=k.b-d,b=max(prev-pb,.0001); d=min(prev,mix(d,prev,a/(a+b))); return vec4(c+g*(1.-w*d)+mouse*(d-.3),d,1.); }
    prev=d; pb=k.b;
  }
  return vec4(c+g-mouse*.3,0.,behind);
}
// the map: distance, sky, leaves
vec3 mk(vec3 t){return vec3(t.r,clamp(t.g*2.-1.,0.,1.),clamp(1.-t.g*2.,0.,1.));}
// the light sheet: 0 darkness, 1 lamps on top, half as wide below: 2 which way things face, 3 hidden layer by day, 4 its darkness, 5 its lamps
vec3 sheet(sampler2D n,vec2 u,float k){u=clamp(u,.0012,.9988);return texture2D(n,k<1.5?vec2((u.x+k)*.5,u.y*TOP):vec2((u.x+k-2.)*.25,TOP+u.y*(1.-TOP))).rgb;}
vec3 pos(vec2 u,float d,float ar){float z=1./(d+.045);return vec3((u.x-.5)*ar*.79*z,(u.y-.5)*.79*z,z);}
// the sun: sol = where it is in the photo, how strong, how high (0 at the horizon, 1 overhead). seen = how much of it shows between the leaves
vec3 sunCol(){return mix(mix(vec3(1.,.36,.10),vec3(1.,.70,.38),smoothstep(.1,.45,sol.w)),vec3(1.,.95,.87),smoothstep(.42,.9,sol.w));}
float grain(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
// how much daylight lands here: the side facing the sun, and the shadows of the wall and trees, which turn and shorten as it climbs
vec3 sunlit(vec2 u,vec3 m,vec3 P,vec3 N,float back){
  if(m.g>.98) return vec3(1.);
  vec3 D=normalize(mix(vec3((sol.x-.5)*arA*.79,(sol.y-.5)*.79-.05,1.),vec3(.3,-.9,-.5),smoothstep(.25,1.,sol.w)));
  float nl=clamp((dot(vec3(D.x,-D.y,D.z),N)+.12)/1.12,0.,1.),sh=0.,j=grain();
  if(sol.w<.9&&back<.5) for(int i=0;i<SHADE;i++){float t=(float(i)+j)/float(SHADE);t=.03+2.3*t*t;vec3 R=P+D*t;if(R.z<.7)break;
    vec2 q=vec2(R.x/(arA*.79),R.y/.79)/R.z+.5;if(q.x<0.||q.x>1.||q.y<0.)break;vec3 k=mk(texture2D(Am,q).rgb);float b=R.z-1./(k.r+.045);sh=max(sh,smoothstep(.02,.10,b)*(1.-smoothstep(.7,1.1,b))*(1.-k.g));}
  float leaf=m.b*(1.-m.g),near=exp(-3.*length((u-sol.xy)*vec2(arA,1.)));
  return mix(vec3(.42,.42,.50)*(.6+.4*sol.w)+sunCol()*(1.7*nl*(1.-sh*.9)+leaf*(.5+2.4*near)*(1.-.5*sh)),vec3(1.06,1.,.92)*(1.-.35*sh*step(.01,m.r)),smoothstep(.35,.85,sol.w)*.8);
}
vec3 beams(vec2 u,vec3 m){ // the disc, its glow, and the light that comes through the gaps in the leaves
  vec2 e=(u-sol.xy)*vec2(arA,1.);float d=length(e),a=0.,j=grain();
  if(d<1.&&m.g<.98){for(int i=0;i<SHADE;i++)a+=mk(texture2D(Am,mix(u,sol.xy,(float(i)+j)/float(SHADE))).rgb).g;a/=float(SHADE);}else a=m.g;
  vec3 c=sunCol();float low=1.-sol.w;
  return c*m.g*(smoothstep(.029,.023,d)*mix(2.6,9.,smoothstep(.25,.75,sol.w))+mix(.7,.42,smoothstep(.4,.8,sol.w))*exp(-d*d*90.)+mix(.30,.12,sol.w)*exp(-d*5.))
    +m.g*vec3(1.,.34,.10)*low*low*.95*exp(-max(hz-u.y,0.)*7.)*(.35+.65*exp(-abs(e.x)*2.2))
    +c*seen*(.55*exp(-d*d*420.)+.20*exp(-d*7.))+c*a*a*(.10+.42*low)*exp(-d*2.6)*(1.-.75*m.g);
}
vec3 lit(vec3 day,sampler2D S,vec2 u,vec3 m,float n,float ar,float sz,float lamps,float back){
  if(n<.003&&sz<.003) return day;
  vec3 al=pow(day,vec3(2.2)); float g=4.*n*(1.-n);
  vec3 dx=-log(1.-min(al,.985))/1.55;
  vec3 gold=mix(vec3(1.),vec3(1.12,.74,.44),g*.85);
  vec3 sun=mix(vec3(1.25,.62,.28),vec3(.42,.50,.72),smoothstep(hz*.56,.0,u.y));
  dx=mix(dx*gold,mix(dx,sun*1.1,g),m.g);
  vec3 P=pos(u,m.r,ar),N=normalize(sheet(S,u,2.)*2.-1.);
  if(sz>0.) dx*=mix(vec3(1.),mix(sunlit(u,m,P,N,back),mix(vec3(.62,.60,.66),vec3(.42,.61,.90),smoothstep(.15,.6,sol.w)),m.g),sz);
  vec3 a=sheet(S,u,back>.5?4.:0.),l=sheet(S,u,back>.5?5.:1.); vec3 x=dx*pow(1.-n,2.4)+a*a*.5*smoothstep(0.,.55,n);
  float at=mix(m.r,u.x*.9,sweep),w=smoothstep(at-.02,at+.13,on*1.2); x*=mix(1.,.3+.7*smoothstep(0.,.8,on),sweep);
  x+=l*l*6.*w*smoothstep(.12,.55,n)*(1.+sweep*1.1*w*(1.-smoothstep(at+.1,at+.3,on*1.2)));
  if(glow>0.){vec3 h=texture2D(Gl,u).rgb; x+=glow*w*h*(vec3(1.,.66,.34)*mix(.08,.6,m.g)+al*vec3(1.,.8,.5)*6.*smoothstep(.16,.3,m.r));}
  if(sz>0.) x+=beams(u,m)*sz*smoothstep(0.,.12,sol.w+.06);
  vec3 add=vec3(0.);
  if(lamps>.5&&n>.01) for(int i=0;i<9;i++){ vec4 L=lamp[i]; if(L.w<.002) continue;
    vec3 Q=pos(L.xy,L.z,ar)+vec3(0.,-.035,-.09); vec3 r=Q-P; float r2=dot(r,r); float nl=dot(normalize(r),N); float wr=.18+m.b*.4;
    add+=L.w*vec3(1.,.63,.30)*(al*.95+.004)*clamp((nl+wr)/(1.+wr),0.,1.)*.020/(r2+.0022);
    if(i>0){ vec2 e=(u-L.xy)*vec2(ar,1.); float s=.0032*(.5+L.z); add+=L.w*vec3(1.,.72,.42)*(3.*exp(-dot(e,e)/(s*s))+.10*exp(-dot(e,e)/(s*s*40.))); }
  }
  x+=(add/(1.+add*.12))*n*(1.-m.g);
  vec3 o=pow(1.-exp(-x*1.55),vec3(1./2.2));
  return o+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
}
#endif
#if LIGHT
vec3 look(sampler2D T,sampler2D M,sampler2D S,vec4 h,float n,float ar,float sz,float lamps){
  vec2 u=h.xy; vec3 m;
  if(h.w>.5){vec3 t=sheet(S,u,3.);m=vec3(h.z,smoothstep(.035,.015,h.z),0.);m.b=(1.-m.g)*clamp((t.g-max(t.r*.98,t.b*1.12))*9.,0.,1.)*.6;return lit(t,S,u,m,n,ar,sz,lamps,1.);}
  m=mk(texture2D(M,u).rgb); if(m.b>0.){float gust=.55+.45*sin(time*.37+u.x*5.);u+=vec2(sin(time*1.7+u.y*34.+u.x*21.),.45*cos(time*1.3+u.x*41.))*.00115*m.b*gust;}
  return lit(texture2D(T,u).rgb,S,u,m,n,ar,sz,lamps,0.);
}
void main(){
  vec4 h=dive2(Am,v,sa,fa,ca,wa); float e=mixT*1.35-.2,k=mixT>0.?1.-smoothstep(e-.16,e+.04,h.z):0.; vec3 col=vec3(0.);
  // the distance turns into the next place first, then it reaches your feet; what is not seen is not drawn
  if(k<.998) col=look(A,Am,An,h,night,arA,sol.z,1.-lampB);
  if(k>.002) col=mix(col,look(B,Bm,Bn,dive2(Bm,v,sb,fb,cb,wb),nightB,arB,0.,lampB),k);
  gl_FragColor=vec4(col,1.);
}
#else
void main(){
  float da,db; vec2 ua=wind(Am,dive(Am,v,sa,fa,ca,wa,da)); vec3 col=texture2D(A,ua).rgb;
  if(mixT>0.){ vec2 ub=wind(Bm,dive(Bm,v,sb,fb,cb,wb,db)); float e=mixT*1.35-.2; col=mix(col,texture2D(B,ub).rgb,1.-smoothstep(e-.16,e+.04,texture2D(Am,ua).r)); }
  gl_FragColor=vec4(col,1.);
}
#endif`.replaceAll('TOP','(2./3.)');
export const count={n:0}; // photos arrived so far, for the opening screen
// unpacked off the main thread, so the page keeps moving while photos arrive
const early={},pic=s=>{const p=early[s];delete early[s];return p??grab(s)},grab=async s=>{const r=await fetch(s,{priority:s.includes('/ap')?'high':'low'});if(!r.ok)throw new Error(s+' '+r.status);const im=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none'});count.n++;count.tell?.();return im};
// width / height of each photo (files in public/home, made by tools/hero_light.py: the photo by day, its map, its light sheet)
const RATIO={apday:1500/993,chowk:2370/1372,ville:2560/1707,stonewall:2560/1707,lmpool:2400/1368};
// raise v when a photo changes: browsers and Cloudflare keep /home/ for a week
const files=(k,small)=>[`/home/${k}${small&&k!='apday'?'-s':''}.webp?v=2`,...['map',small?'light-s':'light'].map(x=>`/home/${k=='apday'?'apnight':k}-${x}.webp?v=2`)];
// start the downloads before there is a 3D view to put them in
export const fetchEarly=(ks,small)=>ks.flatMap(k=>files(k,small)).forEach(s=>(early[s]=grab(s)).catch(()=>{}));
// the lamps alone, very soft: shrunk until nothing sharp is left
const soft=im=>{let from=document.createElement('canvas');from.width=750;from.height=500;from.getContext('2d').drawImage(im,im.width/2,0,im.width/2,im.height*2/3,0,0,750,500);for(const w of [160,48,16,9,18,40,90,180]){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w/1.51);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(from,0,0,c.width,c.height);from=c}return from};
export class Depth{
  constructor(cv,steps=26,lightOn=false){
    this.cv=cv; const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false}); if(!g) throw new Error('no webgl');
    const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o};
    const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS.replaceAll('STEPS',steps).replaceAll('SHADE',steps>20?11:9).replaceAll('#if LIGHT','#if '+(lightOn?1:0))));g.linkProgram(p);this.tex={};this.line=Promise.resolve();
    this.ready=this.setup(p)}
  // the browser builds the program on another thread; asking about it too early would freeze the whole screen until it is done
  async setup(p){const g=this.g,x=g.getExtension('KHR_parallel_shader_compile');if(x)while(!g.getProgramParameter(p,x.COMPLETION_STATUS_KHR)&&!g.isContextLost())await new Promise(r=>setTimeout(r,30));
    if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p)||'no 3D program');g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    this.L={};['A','Am','An','B','Bm','Bn','Gl','glow','sweep','nightB','sol','seen','hz','arB','lampB','sa','fa','sb','fb','ca','cb','mouse','wa','wb','mixT','night','on','time','arA','lamp'].forEach(n=>this.L[n]=g.getUniformLocation(p,n));
    ['A','Am','An','B','Bm','Bn','Gl'].forEach((n,i)=>g.uniform1i(this.L[n],i));
  }
  // one photo at a time goes to the graphics card, with a breath in between
  up(im,unit){return this.line=this.line.then(()=>new Promise(r=>setTimeout(r,20))).then(()=>this.tx(im,unit))}
  tx(im,unit){const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE0+(unit||0));g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
    for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t}
  async load(k,small=false){if(this.tex[k])return;const ar=RATIO[k];const [x,y,z]=await Promise.all(files(k,small).map(pic));await this.ready;
    const T={c:await this.up(x),m:await this.up(y),n:await this.up(z),ar};if(k=='apday')this.gl=await this.up(soft(z),6);
    const c=document.createElement('canvas');c.width=320;c.height=Math.round(320/ar);const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(y,0,0,c.width,c.height);T.px={d:q.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};this.tex[k]=T}
  // any photo with its own depth map, by address
  // bitmaps decode off the main thread, so a photo arriving does not stall the scroll
  async loadFrom(k,src,map){const [x,y]=await Promise.all([src,map].map(async u=>createImageBitmap(await(await fetch(u)).blob(),{colorSpaceConversion:'none'})));await this.ready;this.tex[k]={c:await this.up(x),m:await this.up(y),ar:x.width/x.height}}
  size(w,h,dpr){const W=Math.round(w*dpr),H=Math.round(h*dpr);if(this.cv.width!=W||this.cv.height!=H){this.cv.width=W;this.cv.height=H;this.g.viewport(0,0,W,H)}this.ar=w/h}
  cover(ar,f,z=1){const s=(this.ar>ar?[1,ar/this.ar]:[this.ar/ar,1]).map(x=>x/z);return [s,[Math.min(1-s[0]/2,Math.max(s[0]/2,f[0])),Math.min(1-s[1]/2,Math.max(s[1]/2,f[1]))]]}
  at(k,u,v){const p=this.tex[k].px,x=Math.min(p.w-1,Math.max(0,Math.round(u*p.w))),y=Math.min(p.h-1,Math.max(0,Math.round(v*p.h)));return p.d[(y*p.w+x)*4]/255}
  // screen point (0-1) -> the spot in the garden under it
  hit(a,x,y,m){const [s,f]=this.cover(this.tex[a.k].ar,a.f,a.z),c=a.c,q=[c[0]+(f[0]+(x-.5)*s[0]-c[0])*.93,c[1]+(f[1]+(y-.5)*s[1]-c[1])*.93];let u=q[0],v=q[1],d;for(let i=0;i<=40;i++){d=1-i/40;u=c[0]+(q[0]-c[0])*(1-a.w*d)+m[0]*(d-.3);v=c[1]+(q[1]-c[1])*(1-a.w*d)+m[1]*(d-.3);if(this.at(a.k,u,v)>=d)break}return [u,v,this.at(a.k,u,v)]}
  // a point of the sky on screen -> where that is in the photo, and how open the sky is just there
  sky(a,x,y,m){const [s,f]=this.cover(this.tex[a.k].ar,a.f,a.z),p=this.tex[a.k].px,c=a.c,u=c[0]+(f[0]+(x-.5)*s[0]-c[0])*.93-m[0]*.3,v=c[1]+(f[1]+(y-.5)*s[1]-c[1])*.93-m[1]*.3;let o=0;
    for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const q=Math.round(u*p.w)+i*2,r=Math.round(v*p.h)+j*2;if(q>=0&&q<p.w&&r<p.h)o+=r<0?1:Math.max(0,p.d[(r*p.w+q)*4+1]/127.5-1)}return [u,v,o/25]}
  // a spot in the garden -> where it is on screen
  spot(a,u,v,m){const d=this.at(a.k,u,v),[s,f]=this.cover(this.tex[a.k].ar,a.f,a.z),c=a.c;return [[u,0],[v,1]].map(([p,i])=>.5+(c[i]+(p-c[i]-m[i]*(d-.3))/(1-a.w*d)/.93-f[i])/s[i])}
  // a, b: {k:photo, f:[x,y] what to keep in frame, z:how close, c:[x,y] where you walk to, w:how far}
  draw(a,b,mix,mouse,o={}){const g=this.g,L=this.L,A=this.tex[a.k];if(!A)return;let B=b&&this.tex[b.k];if(!B){B=A;b=a;mix=0}
    [A.c,A.m,A.n,B.c,B.m,B.n,this.gl].forEach((t,i)=>{if(t){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)}});
    const [sa,fa]=this.cover(A.ar,a.f,a.z),[sb,fb]=this.cover(B.ar,b.f,b.z);
    g.uniform2fv(L.sa,sa);g.uniform2fv(L.fa,fa);g.uniform2fv(L.sb,sb);g.uniform2fv(L.fb,fb);g.uniform2fv(L.ca,a.c);g.uniform2fv(L.cb,b.c);
    g.uniform2fv(L.mouse,mouse);g.uniform1f(L.wa,a.w);g.uniform1f(L.wb,b.w);g.uniform1f(L.mixT,mix);g.uniform1f(L.time,performance.now()/1000);
    g.uniform1f(L.night,o.night||0);g.uniform1f(L.nightB,o.nightB||0);g.uniform1f(L.hz,o.hz||.52);g.uniform1f(L.arB,B.ar);g.uniform1f(L.lampB,o.lampB?1:0);g.uniform1f(L.on,o.on??1);g.uniform4fv(L.sol,o.sun?o.sun.slice(0,4):[0,0,0,0]);g.uniform1f(L.seen,o.sun?.[4]||0);g.uniform1f(L.glow,o.glow||0);g.uniform1f(L.sweep,o.sweep?1:0);g.uniform1f(L.arA,A.ar);if(o.lamps)g.uniform4fv(L.lamp,o.lamps);g.drawArrays(g.TRIANGLES,0,3)}
}
