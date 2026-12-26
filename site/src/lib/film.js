import PACKS from './film-packs.json';
// The garden film: 132 pictures of the family arriving, then 139 of the garden, moved by scrolling. Only the few near the current one are kept unpacked in memory.
export class Film{
  constructor(cv,{small=false}={}){this.cv=cv;this.g=cv.getContext('2d',{alpha:false});this.small=small;
    // where the pictures sit inside the real photo (2560 x 1707)
    this.R=small?[84.94+314*1.86,291.1,600*1.86,1339.2]:[84.94,291.1,2380.8,1339.2];
    this.set=small?'m':'d';this.N=271;this.im=[];this.bm=[];this.busy={};this.at=0;this.wk=[]}
  // story position -> picture
  static KEY=[[1.02,0],[1.06,131],[1.85,132],[2.6,147.5],[3.42,202],[4.05,245.5],[4.75,270]];
  pic(p){const K=Film.KEY.slice();if(this.small)K[0]=[1.02,42]; // a phone shows only the middle, where they arrive later
    if(p<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(p<K[i][0])return K[i-1][1]+(K[i][1]-K[i-1][1])*(p-K[i-1][0])/(K[i][0]-K[i-1][0]);return this.N-1}
  // the pictures come packed back to back in a few files (made by tools/make_film_packs.mjs)
  async pack(set,n){const r=await fetch(`/home/film/${set}-${n}.bin`);if(!r.ok)throw new Error('film '+r.status);const b=await r.arrayBuffer();let at=0;return PACKS[set].packs[n].map(l=>new Blob([b.slice(at,at+=l)],{type:'image/avif'}))}
  want(i){if(!this.im[i]||this.bm[i]||this.busy[i])return;this.busy[i]=1;return createImageBitmap(this.im[i]).then(b=>{this.bm[i]=b}).catch(()=>{}).finally(()=>{delete this.busy[i]})}
  async load(){const m=new Image;m.src=`/home/court${this.small?'-s':''}.webp`;await m.decode();this.photo=m;
    const {from,packs}=PACKS[this.set];
    // a few pictures always stay unpacked, so a fast jump never shows a gap
    this.key=new Set([this.N-1]);for(let i=0;i<this.N;i+=this.small?24:16)this.key.add(i);
    let k=from;const add=async n=>{const L=await this.pack(this.set,n);const a=k;L.forEach((b,x)=>{this.im[a+x]=b});k+=L.length;await Promise.all([...this.key].filter(i=>i>=a&&i<a+L.length).map(i=>this.want(i)))};
    await add(0);if(!this.bm[this.near(0)])await this.want(from);this.ready=true;
    (async()=>{for(let n=1;n<packs.length;n++)await add(n);
      // the family walking in: 84 small pictures laid over the last film picture
      let i=0;for(let n=0;n<PACKS.w.packs.length;n++)for(const b of await this.pack('w',n)){const at=i++;try{this.wk[at]=await createImageBitmap(b)}catch{}}})().catch(e=>console.warn(e))}
  size(w,h,d){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.ar=w/h;this.g.imageSmoothingQuality='high'}
  near(i){for(let k=0;k<=this.N;k++){if(this.bm[i-k])return i-k;if(this.bm[i+k])return i+k}}
  draw(p,mx=0,my=0){if(!this.ready)return;
    const cl=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),sm=t=>t*t*(3-2*t),st=(a,b,t)=>sm(cl((t-a)/(b-a)));
    const r=this.pic(p),f=r<132?Math.round(r):r,i=Math.floor(f),t=f-i,dir=f>=this.at?1:-1;this.at=f;
    for(let k=-2;k<=(this.small?9:12);k++)this.want(i+k*dir);
    for(const k in this.bm)if(Math.abs(k-i)>16&&!this.key.has(+k)){this.bm[k].close();delete this.bm[k]}
    // the view starts a little closer and draws back; it never leaves the film until the real photo has taken over
    const W=2560,H=1707,R=this.R,out=st(4.82,4.98,p),open=st(4.88,5.11,p),z=1+(this.small?.05:.12)*(1-st(1,3.2,p)),ar=W/H,s=this.ar>ar?[1,ar/this.ar]:[this.ar/ar,1];
    let w=s[0]*.93*W/z,h=s[1]*.93*H/z;const q=Math.min(1,R[2]*.985/w,R[3]*.985/h),k=q+(1-q)*open;w*=k;h*=k;
    let x=W*(this.small?.507-.033*open:.498)-w/2+mx*14*(1-open),y=H*(.6+(Math.min(1-s[1]/2,Math.max(s[1]/2,.56+.14*(1-st(1.9,2.8,p))))-.6)*.93)-h/2+my*8*(1-open);
    const lx=cl(x,R[0],R[0]+R[2]-w),ly=cl(y,R[1],R[1]+R[3]-h);x=lx+(cl(x,0,W-w)-lx)*open;y=ly+(cl(y,0,H-h)-ly)*open;
    const g=this.g,c=this.cv,sx=c.width/w,sy=c.height/h,put=(b,X,Y,BW,BH,a)=>{g.globalAlpha=a;g.drawImage(b,(X-x)*sx,(Y-y)*sy,BW*sx,BH*sy)};
    if(open>0)put(this.photo,0,0,W,H,1);
    if(out<1){const a=this.bm[i]||this.bm[this.near(i)];if(!a)return;const b=this.bm[i+1];
      if(!out){put(a,...R,1);if(b&&this.bm[i]&&t>.02)put(b,...R,t)}else put(a,...R,1);
      const v=cl((p-4.75)/.05)*83,n=Math.floor(v),B=[84.94+640*1.488,291.1+430*1.488,240*1.488,300*1.488];
      if(v>0&&this.wk[n]){put(this.wk[n],...B,1);if(this.wk[n+1])put(this.wk[n+1],...B,v-n)}}
    if(out>0)put(this.photo,0,0,W,H,out);
    g.globalAlpha=1;this.shown=[f,!!this.bm[i]]}
}
