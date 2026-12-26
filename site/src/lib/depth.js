// Draws a photo as a real 3D space using its depth map, moves the leaves, and lights the garden at night.
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;
uniform sampler2D A,Am,B,Bm,N0,N1,Nn;uniform vec2 sa,fa,sb,fb,ca,cb,mouse;uniform float wa,wb,mixT,night,on,time,arA;uniform vec4 lamp[9];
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
vec3 pos(vec2 u,float d){float z=1./(d+.045);return vec3((u.x-.5)*arA*.79*z,(u.y-.5)*.79*z,z);}
vec3 lit(vec3 day,vec2 u,vec3 m,float n){
  if(n<.003) return day;
  vec3 al=pow(day,vec3(2.2)); float g=4.*n*(1.-n);
  vec3 dx=-log(1.-min(al,.985))/1.55;
  vec3 gold=mix(vec3(1.),vec3(1.12,.74,.44),g*.85);
  vec3 sun=mix(vec3(1.25,.62,.28),vec3(.42,.50,.72),smoothstep(.29,.0,u.y));
  dx=mix(dx*gold,mix(dx,sun*1.1,g),m.g);
  vec3 a=texture2D(N0,u).rgb,l=texture2D(N1,u).rgb; vec3 x=dx*pow(1.-n,2.4)+a*a*.5*smoothstep(0.,.55,n);
  float w=smoothstep(m.r-.02,m.r+.13,on*1.2); x+=l*l*6.*w*smoothstep(.12,.55,n);
  vec3 P=pos(u,m.r),N=normalize(texture2D(Nn,u).rgb*2.-1.); vec3 add=vec3(0.);
  for(int i=0;i<9;i++){ vec4 L=lamp[i]; if(L.w<.002) continue;
    vec3 Q=pos(L.xy,L.z)+vec3(0.,-.035,-.09); vec3 r=Q-P; float r2=dot(r,r); float nl=dot(normalize(r),N); float wr=.18+m.b*.4;
    add+=L.w*vec3(1.,.63,.30)*(al*.95+.004)*clamp((nl+wr)/(1.+wr),0.,1.)*.020/(r2+.0022);
    if(i>0){ vec2 e=(u-L.xy)*vec2(arA,1.); float s=.0032*(.5+L.z); add+=L.w*vec3(1.,.72,.42)*(3.*exp(-dot(e,e)/(s*s))+.10*exp(-dot(e,e)/(s*s*40.))); }
  }
  x+=(add/(1.+add*.12))*n*(1.-m.g);
  vec3 o=pow(1.-exp(-x*1.55),vec3(1./2.2));
  return o+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
}
#endif
void main(){
  float da,db; vec2 ua=wind(Am,dive(Am,v,sa,fa,ca,wa,da)); vec3 ma=texture2D(Am,ua).rgb; vec3 col=texture2D(A,ua).rgb;
  #if LIGHT
  col=lit(col,ua,ma,night);
  #endif
  if(mixT>0.){ // the distance turns into the next place first, then it reaches your feet
    vec2 ub=wind(Bm,dive(Bm,v,sb,fb,cb,wb,db)); vec3 b=texture2D(B,ub).rgb;
    float e=mixT*1.35-.2; float k=1.-smoothstep(e-.16,e+.04,ma.r); col=mix(col,b,k);
  }
  gl_FragColor=vec4(col,1.);
}`;
const pic=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
// width / height of each photo (files in public/home: the photo, its depth map, and three light maps for the night ones)
const RATIO={apnight:1500/993,chowk:2370/1372,ville:2560/1707,stonewall:2560/1707,lmpool:2560/1707};
export class Depth{
  constructor(cv,steps=26,lightOn=false){
    this.cv=cv; const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false}); if(!g) throw new Error('no webgl');
    const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o};
    const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS.replaceAll('STEPS',steps).replaceAll('#if LIGHT','#if '+(lightOn?1:0))));g.linkProgram(p);g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    this.L={};['A','Am','B','Bm','N0','N1','Nn','sa','fa','sb','fb','ca','cb','mouse','wa','wb','mixT','night','on','time','arA','lamp'].forEach(n=>this.L[n]=g.getUniformLocation(p,n));
    ['A','Am','B','Bm','N0','N1','Nn'].forEach((n,i)=>g.uniform1i(this.L[n],i)); this.tex={};
  }
  tx(im,unit){const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE0+(unit||0));g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
    for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t}
  async load(k,max=9999,small=false){if(this.tex[k])return;const ar=RATIO[k];let [x,y]=await Promise.all([pic(`/home/${k}${small&&k!="apnight"?"-s":""}.webp`),pic(`/home/${k}-depth.webp`)]);await x.decode();
    if(x.width>max){const c=document.createElement('canvas');c.width=max;c.height=Math.round(max/ar);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(x,0,0,c.width,c.height);x=c}
    this.tex[k]={c:this.tx(x),m:this.tx(y),ar};
    const c=document.createElement('canvas');c.width=320;c.height=Math.round(320/ar);const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(y,0,0,c.width,c.height);this.tex[k].px={d:q.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}}
  // any photo with its own depth map, by address
  // bitmaps decode off the main thread, so a photo arriving does not stall the scroll
  async loadFrom(k,src,map){const [x,y]=await Promise.all([src,map].map(async u=>createImageBitmap(await(await fetch(u)).blob(),{colorSpaceConversion:'none'})));this.tex[k]={c:this.tx(x),m:this.tx(y),ar:x.width/x.height}}
  async loadNight(k){const im=await Promise.all([0,1,2].map(n=>pic(`/home/${k}-n${n}.webp`)));(this.nt??={})[k]=im.map(i=>this.tx(i,4))}
  size(w,h,dpr){const W=Math.round(w*dpr),H=Math.round(h*dpr);if(this.cv.width!=W||this.cv.height!=H){this.cv.width=W;this.cv.height=H;this.g.viewport(0,0,W,H)}this.ar=w/h}
  cover(ar,f,z=1){const s=(this.ar>ar?[1,ar/this.ar]:[this.ar/ar,1]).map(x=>x/z);return [s,[Math.min(1-s[0]/2,Math.max(s[0]/2,f[0])),Math.min(1-s[1]/2,Math.max(s[1]/2,f[1]))]]}
  at(k,u,v){const p=this.tex[k].px,x=Math.min(p.w-1,Math.max(0,Math.round(u*p.w))),y=Math.min(p.h-1,Math.max(0,Math.round(v*p.h)));return p.d[(y*p.w+x)*4]/255}
  // screen point (0-1) -> the spot in the garden under it
  hit(a,x,y,m){const [s,f]=this.cover(this.tex[a.k].ar,a.f,a.z),c=a.c,q=[c[0]+(f[0]+(x-.5)*s[0]-c[0])*.93,c[1]+(f[1]+(y-.5)*s[1]-c[1])*.93];let u=q[0],v=q[1],d;for(let i=0;i<=40;i++){d=1-i/40;u=c[0]+(q[0]-c[0])*(1-a.w*d)+m[0]*(d-.3);v=c[1]+(q[1]-c[1])*(1-a.w*d)+m[1]*(d-.3);if(this.at(a.k,u,v)>=d)break}return [u,v,this.at(a.k,u,v)]}
  // a spot in the garden -> where it is on screen
  spot(a,u,v,m){const d=this.at(a.k,u,v),[s,f]=this.cover(this.tex[a.k].ar,a.f,a.z),c=a.c;return [[u,0],[v,1]].map(([p,i])=>.5+(c[i]+(p-c[i]-m[i]*(d-.3))/(1-a.w*d)/.93-f[i])/s[i])}
  // a, b: {k:photo, f:[x,y] what to keep in frame, z:how close, c:[x,y] where you walk to, w:how far}
  draw(a,b,mix,mouse,o={}){const g=this.g,L=this.L,A=this.tex[a.k];if(!A)return;let B=b&&this.tex[b.k];if(!B){B=A;b=a;mix=0}
    [A.c,A.m,B.c,B.m].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});
    if(this.nt?.[a.k])this.nt[a.k].forEach((t,i)=>{g.activeTexture(g.TEXTURE4+i);g.bindTexture(g.TEXTURE_2D,t)});
    const [sa,fa]=this.cover(A.ar,a.f,a.z),[sb,fb]=this.cover(B.ar,b.f,b.z);
    g.uniform2fv(L.sa,sa);g.uniform2fv(L.fa,fa);g.uniform2fv(L.sb,sb);g.uniform2fv(L.fb,fb);g.uniform2fv(L.ca,a.c);g.uniform2fv(L.cb,b.c);
    g.uniform2fv(L.mouse,mouse);g.uniform1f(L.wa,a.w);g.uniform1f(L.wb,b.w);g.uniform1f(L.mixT,mix);g.uniform1f(L.time,performance.now()/1000);
    g.uniform1f(L.night,o.night||0);g.uniform1f(L.on,o.on??1);g.uniform1f(L.arA,A.ar);if(o.lamps)g.uniform4fv(L.lamp,o.lamps);g.drawArrays(g.TRIANGLES,0,3)}
}
