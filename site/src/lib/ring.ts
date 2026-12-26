// Five photos on the inside of a round wall, seen from the middle. One WebGL canvas; the photos bend around you.
const N = 5;
const STEP = (Math.PI * 2) / N;
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D T0,T1,T2,T3,T4;uniform float ar[5],on[5],fy[5],A,turn,fov;
vec2 fit(vec2 q,float r,float f,float w){vec2 k=r>w?vec2(w/r,1.):vec2(1.,r/w);return q*k+(1.-k)*vec2(.5,f);} // f: which height to keep, 0 is the top
void main(){
  vec2 p=(v-.5)*2.; float K=sqrt(1.+fov*fov);          // K: the wall just reaches the top and bottom at the screen's sides
  float a=atan(p.x*fov),y=p.y*cos(a)*K,s=a/${STEP.toFixed(5)}+turn,x=fract(s); int i=int(mod(floor(s),5.));
  float w=${STEP.toFixed(5)}*K*A/(2.*fov); vec2 q=vec2(x,y*.5+.5); vec3 c; float o;
  if(i==0){c=texture2D(T0,fit(q,ar[0],fy[0],w)).rgb;o=on[0];}else if(i==1){c=texture2D(T1,fit(q,ar[1],fy[1],w)).rgb;o=on[1];}
  else if(i==2){c=texture2D(T2,fit(q,ar[2],fy[2],w)).rgb;o=on[2];}else if(i==3){c=texture2D(T3,fit(q,ar[3],fy[3],w)).rgb;o=on[3];}
  else{c=texture2D(T4,fit(q,ar[4],fy[4],w)).rgb;o=on[4];}
  o*=smoothstep(.005,.0068,min(x,1.-x))*smoothstep(0.,.005,1.-abs(y));
  gl_FragColor=vec4(mix(vec3(.961,.961,.949),c,o),1.);   // --paper between the photos
}`;

export class Ring {
  turn = 0.5; // 0.5 = the first photo straight ahead
  fov = 1.2;
  private g: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private ar = new Float32Array(N).fill(1.5);
  private on = new Float32Array(N);
  private fy = new Float32Array(N).fill(0.5);
  private ready: boolean[] = [];

  constructor(private cv: HTMLCanvasElement) {
    const g = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!g) throw new Error('no webgl');
    this.g = g;
    const p = g.createProgram()!;
    for (const [t, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
      const s = g.createShader(t)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? 'shader');
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const n of ['ar', 'on', 'fy', 'A', 'turn', 'fov']) this.u[n] = g.getUniformLocation(p, n);
    for (let i = 0; i < N; i++) g.uniform1i(g.getUniformLocation(p, `T${i}`), i);
  }

  async load(i: number, url: string, keep = 0.5) {
    this.fy[i] = keep;
    const b = await createImageBitmap(await (await fetch(url)).blob());
    const g = this.g;
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, val] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, val);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, b);
    this.ar[i] = b.width / b.height; this.ready[i] = true; b.close();
  }

  size(dpr: number) {
    const w = Math.round(this.cv.offsetWidth * dpr), h = Math.round(this.cv.offsetHeight * dpr);
    if (this.cv.width === w && this.cv.height === h) return;
    this.cv.width = w; this.cv.height = h; this.g.viewport(0, 0, w, h);
  }

  /** the photo straight ahead */
  get at() { return ((Math.floor(this.turn) % N) + N) % N; }
  /** the wall position under a point across the canvas (0 to 1) */
  under(x: number) { return this.turn + Math.atan((x * 2 - 1) * this.fov) / STEP; }
  /** the nearest turn that puts photo i straight ahead */
  to(i: number) { const d = ((((i + 0.5 - this.turn) % N) + N * 1.5) % N) - N / 2; return this.turn + d; }

  draw() {
    const { g, u } = this;
    for (let i = 0; i < N; i++) if (this.ready[i]) this.on[i] = Math.min(1, this.on[i] + 0.03);
    g.uniform1fv(u.ar, this.ar); g.uniform1fv(u.on, this.on); g.uniform1fv(u.fy, this.fy);
    g.uniform1f(u.A, this.cv.width / this.cv.height); g.uniform1f(u.fov, this.fov);
    g.uniform1f(u.turn, ((this.turn % N) + N) % N);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
