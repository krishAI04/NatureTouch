// The new homepage: the walk through five gardens, the photo row, and the film of bare land becoming a garden.
import { gsap, ScrollTrigger, getLenis } from './motion';
import { Depth } from './depth.js';
import { startFilm } from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=$('.nh');
const calm=root.classList.contains('calm'), // set in index.astro
  touch=matchMedia('(pointer:coarse)').matches,small=innerWidth<=800;
const cl=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),sm=t=>t*t*(3-2*t);

/* the walk */
const walk=$('.hero'),stage=walk.querySelector('.stage'),caps=[...walk.querySelectorAll('.cap')],sun=$('.sun input'),ways=$('.ways');
const S=[{k:'apnight',f:[small?.66:.5,.62],c:[.6,.62]},{k:'chowk',f:[.5,.5],c:[.5,.38],s:.5},{k:'ville',f:[.49,.55],c:[.48,.60],s:.75},{k:'stonewall',f:[small?.44:.5,.6],c:[.47,.66]},{k:'lmpool',f:[small?.52:.5,.55],c:[.42,.54],s:.5}],END=4,LAMP=3;
// places you can step to: [from, to, x, y in the photo, name]
const GO=[[0,1,.80,small?.5:.645,'Naya Raipur'],[1,2,.72,.33,'Wallfort Ville'],[2,3,.48,.66,'The stone garden'],[3,4,.60,.50,'LM Farm'],[4,1,.17,.47,'Naya Raipur']];
GO.forEach(g=>{const b=document.createElement('button');b.innerHTML='<i></i>'+g[4];b.onclick=()=>travel(g[0],g[1]);ways.append(b);g.b=b});
const L={night:1,mx:0,my:0,dolly:0,on:0},LP=S.map(()=>new Float32Array(36)),TOTAL=5.25;
// the walk waits at the stone garden, so there is time to place lamps
const warp=t=>t<3.45?t:t<4.15?3.45+(t-3.45)*.15:t-.595,unwarp=p=>p<3.45?p:p<3.555?3.45+(p-3.45)/.15:p+.595;let view,ready=false,shown=-1,jump=null,cur=0,placed=0,pt=null,over=false;
function show(i){if(i==shown)return;shown=i;caps.forEach((c,n)=>c.classList.toggle('on',n==i))}
const span=()=>walk.offsetHeight-innerHeight,wAt=(pos,n)=>n==LAMP&&pos>n?.138+(pos-n)*.1:cl((pos-n+.38)/1.38)*.5*(S[n].s||1),far=()=>[L.mx*.022,L.my*.014];
function travel(a,b){if(jump||!view.tex[S[b].k])return;show(-1);jump={a,b,m:0,n:dark(at_),wa:wAt(at_,a),wb:.02};
  gsap.to(jump,{m:1,wa:'+=.32',wb:wAt(b+.1,b),duration:2,ease:'power2.inOut',onComplete(){getLenis()?.scrollTo(walk.offsetTop+unwarp(b+.1)/TOTAL*span(),{immediate:true,force:true});at_=b+.1;setTimeout(()=>{jump=null},60)}})}
let at_=0;
// night at the airport; at the stone garden the evening falls as you scroll
const dark=pos=>pos<1?1:pos<LAMP||pos>=LAMP+1?0:L.night*sm(cl((pos-LAMP-.06)/.34)),pose=pos=>{const i=Math.min(END,Math.floor(pos));return {...S[i],w:wAt(pos,i)+(i?0:L.dolly-.137)}};
function frame(){
  const t=walk.getBoundingClientRect();if(t.bottom<0||!view)return;
  if(jump){GO.forEach(g=>g.b.classList.remove('on'));view.draw({...S[jump.a],w:jump.wa},{...S[jump.b],w:jump.wb},sm(jump.m),far(),{night:jump.n,on:1,lamps:LP[jump.a]});return}
  const pos=at_=warp(cl(-t.top/span())*TOTAL),i=Math.min(END,Math.floor(pos)),f=pos-i,m=i<END?sm(cl((f-.62)/.38)):0,A=pose(pos),B=i<END?{...S[i+1],w:wAt(pos,i+1)}:null,mo=far(),n=dark(pos),lamps=LP[i];
  if(i!=cur){cur=i;lamps[2]=0}
  stage.classList.toggle('isday',n<.35);const can=!touch&&n>.5&&m<.1&&over&&ready;stage.classList.toggle('canlight',can);
  const got=view.tex[S[i].k]; // a quick scroll can arrive before the photo has
  if(pt&&got&&n>.05){const h=view.hit(A,pt[0],pt[1],mo),q=lamps[2]?.16:1;lamps[0]+=(h[0]-lamps[0])*q;lamps[1]+=(h[1]-lamps[1])*q;lamps[2]+=(h[2]-lamps[2])*q}
  lamps[3]+=((can?i?1.15:3.4:0)-lamps[3])*.08;
  view.draw(A,B,m,mo,{night:n,on:i?1:L.on,lamps});
  if(ready)show(m>.62?i+1:m>.12?-1:i);
  GO.forEach(g=>{g.b.classList.toggle('on',ready&&g[0]==i&&shown==i&&!!view.tex[S[g[1]].k]);if(g[0]!=i||!got)return;const [x,y]=view.spot(A,g[2],g[3],mo),bw=g.b.offsetWidth||150;g.b.style.transform=`translate(${Math.round(cl(x*innerWidth-15,12,innerWidth-bw-12))}px,${Math.round(y*stage.offsetHeight-22)}px)`})
}
function place(x,y){ // a lamp stays where you put it, in 3D
  if(jump||!view.tex[S[cur].k]||dark(at_)<.5||at_-cur>.62&&cur<END)return;const h=view.hit(pose(at_),x,y,far());if(h[2]<.06)return;
  const lamps=LP[cur],i=1+placed++%8,o={v:0};lamps[i*4]=h[0];lamps[i*4+1]=h[1];lamps[i*4+2]=h[2];gsap.to(o,{v:cur?.85:2.4,duration:.9,ease:'power2.out',onUpdate:()=>lamps[i*4+3]=o.v})}
startFilm($('.film'));

(async()=>{
  if(calm){root.classList.add('calm');return}
  if(touch)$('.ck').textContent='Tap';
  try{
    view=new Depth(stage.querySelector('canvas'),touch?18:28,true);
    const fit=()=>view.size(innerWidth,stage.offsetHeight,Math.min(devicePixelRatio,1.5));fit();addEventListener('resize',fit);
    await Promise.all([view.load('apnight'),view.loadNight('apnight')]);
    root.classList.add('gl');gsap.ticker.add(frame);
    const mx=gsap.quickTo(L,'mx',{duration:1.4,ease:'power3.out'}),my=gsap.quickTo(L,'my',{duration:1.4,ease:'power3.out'});
    if(touch)gsap.to(L,{mx:.7,duration:5,ease:'sine.inOut',yoyo:true,repeat:-1});
    else addEventListener('pointermove',e=>{const x=e.clientX/innerWidth,y=e.clientY/innerHeight;mx(x*2-1);my(y*2-1);pt=[x,y];over=!!e.target.closest('.stage')&&!e.target.closest('.play,button')});
    stage.addEventListener('click',e=>{if(!e.target.closest('.play,button,a'))place(e.clientX/innerWidth,(e.clientY-stage.getBoundingClientRect().top)/stage.offsetHeight)});
    // the airport switches on, from the far end towards you
    gsap.timeline().fromTo(L,{dolly:-.05},{dolly:.05,duration:7,ease:'power2.out'},0).to(L,{on:1,duration:5,ease:'power2.in'},.3).add(()=>{ready=true;show(0)},1.3);
    const mark=()=>sun.style.setProperty('--n',L.night);mark();
    sun.addEventListener('input',()=>gsap.to(L,{night:sun.value/100,duration:.5,overwrite:'auto',onUpdate:mark}));
    for(const k of ['chowk','ville','stonewall','lmpool'])await view.load(k,9999,small);await view.loadNight('stonewall');const n=shown;shown=-2;show(n);
  }catch(e){console.error(e);root.classList.add('calm')}
})();

if(!calm){
  /* the gardens move by themselves; drag, swipe sideways or use the arrow keys to move them yourself */
  {const row=$('.row'),tr=$('.track'),btn=$('#still');[...tr.children].forEach(g=>{const c=g.cloneNode(true);c.setAttribute('aria-hidden','true');tr.append(c)});
    let x=0,v=0,held=null,paused=false,seen=false,W=0;const auto=small?-34:-58,fit=()=>{W=tr.scrollWidth/2};fit();addEventListener('resize',fit);
    new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(row);
    gsap.ticker.add((t,ms)=>{if(!seen)return;const d=Math.min(ms,50)/1000;if(!held){v+=((paused?0:auto)-v)*(1-Math.exp(-d*2.6));x+=v*d}
      else if(performance.now()-held.t>90)v=0;
      x=gsap.utils.wrap(-W,0,x);tr.style.transform=`translate3d(${x}px,0,0)`});
    row.addEventListener('pointerdown',e=>{if(e.button)return;held={x:e.clientX,t:performance.now()};v=0;row.setPointerCapture(e.pointerId);row.classList.add('held')});
    row.addEventListener('pointermove',e=>{if(!held)return;const n=performance.now(),dx=e.clientX-held.x,dt=Math.max(n-held.t,4)/1000;x+=dx;v=v*.6+gsap.utils.clamp(-2600,2600,dx/dt)*.4;held={x:e.clientX,t:n}});
    const drop=()=>{held=null;row.classList.remove('held')};['pointerup','pointercancel','lostpointercapture'].forEach(k=>row.addEventListener(k,drop));
    row.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();x-=e.deltaX;v=0}},{passive:false});
    row.addEventListener('keydown',e=>{const k={ArrowLeft:1,ArrowRight:-1}[e.key];if(k){e.preventDefault();v=k*1100}});
    btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play':'Pause'}}
  /* 2010 is drawn in bronze and filled in from the ground up, the sentence turns from bronze to ink as it is read, then the teams are marked off */
  {const w=$('.who'),p=$('.read'),lines=w.querySelectorAll('.year__line path'),own=$('.own'),li=[...own.children];
    p.setAttribute('aria-label',p.textContent);p.setAttribute('role','text');p.innerHTML=p.textContent.split(' ').map(x=>`<i aria-hidden="true"><b>${x}</b></i>`).join(' ');
    const words=p.querySelectorAll('b'),box=w.querySelector('.year__up'),y=+box.getAttribute('y'),h=+box.getAttribute('height');
    // the drawing starts while the section is still coming up, so the screen is never empty
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:w,start:'top 88%',end:'bottom bottom+=8%',scrub:.6}})
      .fromTo(lines,{strokeDashoffset:1},{strokeDashoffset:0,duration:3.9,stagger:.35,ease:'sine.inOut'},0)
      .fromTo(box,{attr:{y:y+h}},{attr:{y},duration:2.6,ease:'sine.inOut'},3.9)
      .fromTo(words,{yPercent:118},{yPercent:0,duration:1.1,ease:'power3.out',stagger:.2},5)
      .fromTo(words,{color:'#a06a2c'},{color:'#1d1f1c',duration:1.3,stagger:.2},5.6)
      .fromTo(own,{'--w':0},{'--w':1,duration:2.2,ease:'sine.inOut'},7.8)
      .fromTo(li,{'--t':0},{'--t':1,duration:.5,stagger:.66},7.8)
      .fromTo(li.at(-1),{'--e':0},{'--e':1,duration:.5},9.8)
      .fromTo(li.map(x=>x.firstChild),{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.9,ease:'power2.out',stagger:.66},8.1)
      .to({},{duration:.7})}
  /* headings rise, plants grow, the title comes up behind the tree */
  $$('.up').forEach(h=>{h.innerHTML=`<span class="ln"><span>${h.innerHTML}</span></span>`;gsap.from(h.querySelector('.ln>span'),{yPercent:115,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 86%'}})});
  gsap.from('.shelf img',{yPercent:104,duration:1.7,ease:'expo.out',stagger:.13,scrollTrigger:{trigger:'.shelf',start:'top 72%'}});
  $$('.shelf figure').forEach(f=>f.addEventListener('pointerenter',()=>gsap.timeline().to(f.querySelector('img'),{rotation:2.6,duration:.35,ease:'sine.out'}).to(f.querySelector('img'),{rotation:-1.5,duration:.5,ease:'sine.inOut'}).to(f.querySelector('img'),{rotation:0,duration:.7,ease:'sine.inOut'})));
  gsap.fromTo('.contact .title',{y:()=>innerHeight*.62},{y:0,ease:'none',scrollTrigger:{trigger:'.contact',start:'top 65%',end:'bottom bottom',scrub:.8,invalidateOnRefresh:true}});
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
}

/* what we do */
const bs=$$('.list button'),ps=$$('.pics div');let at=0;
const pick=n=>{if(n==at)return;ps.forEach(p=>p.classList.remove('was'));ps[at].classList.add('was');ps[at].classList.remove('on');ps[n].classList.add('on');at=n;bs.forEach((b,i)=>{b.setAttribute('aria-expanded',i==n);b.nextElementSibling.classList.toggle('on',i==n)})};
if(calm)bs.forEach((b,i)=>b.onclick=()=>pick(i));
else{
  // each name gets a quarter of the way: written in, held, then wiped as the next is written
  const w=$('.work'),run=()=>w.offsetHeight-innerHeight,nm=bs.map(b=>b.firstElementChild),tl=gsap.timeline({defaults:{ease:'none',duration:.11},scrollTrigger:{trigger:w,start:()=>`top ${run()*.1}px`,end:'bottom bottom',scrub:.5,invalidateOnRefresh:true},
    onUpdate(){pick(Math.max(0,Math.min(3,Math.floor((tl.time()-.1+.03)/.25))))}});
  nm.forEach((n,i)=>{tl.fromTo(n,{'--f':'0%'},{'--f':'112%'},i*.25+(i?.05:0));if(i)tl.fromTo(nm[i-1],{'--a':'0%'},{'--a':'100%'},i*.25+.03)});
  tl.to({},{duration:.01},1.09);
  bs.forEach((b,i)=>b.onclick=()=>{const y=w.getBoundingClientRect().top+scrollY+run()*(i*.25+.13),l=getLenis();l?l.scrollTo(y,{duration:1.1}):scrollTo({top:y,behavior:'smooth'})});
  // the words on the bare land come up from behind the wall
  gsap.from('.film__now b',{yPercent:135,ease:'power2.out',stagger:.16,scrollTrigger:{trigger:'.film__box',start:'top 72%',end:()=>innerWidth>innerHeight?'top 32%':'top 45%',scrub:.6}});
}
