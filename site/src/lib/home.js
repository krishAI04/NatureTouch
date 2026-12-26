// The new homepage: the walk through five gardens, the photo row, and the film of bare land becoming a garden.
import { gsap, ScrollTrigger, getLenis } from './motion';
import { Depth, count, fetchEarly } from './depth.js';
import { startFilm } from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=$('.nh');
const opening=$('.opening');
const calm=root.classList.contains('calm'), // set in index.astro
  touch=matchMedia('(pointer:coarse)').matches,small=innerWidth<=800;
const cl=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),sm=t=>t*t*(3-2*t);

/* the walk */
const walk=$('.hero'),stage=walk.querySelector('.stage'),caps=[...walk.querySelectorAll('.cap')],ways=$('.ways');
// night and day take turns: up = it starts at night and the sun rises, otherwise it starts by day and the sun sets. So each garden begins as the last one ended.
// sun: [x at the horizon, x at the top, horizon, top] on screen. hz: the horizon in the photo, for the colours of the sky
const S=[{k:'apday',f:[small?.66:.5,.62],c:[.6,.62],up:1,hz:.80,sun:small?[.10,.30,.62,.16]:[.10,.30,.64,.17]},
  {k:'lmpool',f:[small?.53:.5,.55],c:[.50,.52],s:.5,hz:.58,sun:small?[.58,.68,.45,-.12]:[.575,.66,.45,-.12]},
  {k:'stonewall',f:[small?.44:.5,.6],c:[.47,.66],s:.6,up:1,hz:.52,sun:small?[.12,.26,.5,.17]:[.25,.65,.5,.1]},
  {k:'chowk',f:[.5,.5],c:[.5,.38],s:.5,hz:.30,sun:small?[.58,.75,.225,-.12]:[.545,.66,.21,-.12]},
  {k:'ville',f:[.49,.55],c:[.48,.60],s:.75,up:1,hz:.62,sun:small?[.50,.60,.52,.15]:[.49,.565,.52,.13]}],END=4,LAMP=2;
// places you can step to: [from, to, x, y in the photo, name]
const GO=[[0,1,.80,small?.5:.645,'LM Farm'],[1,2,.17,.47,'The stone garden'],[2,3,.60,.50,'Naya Raipur'],[3,4,.72,.33,'Wallfort Ville'],[4,1,.48,.66,'LM Farm']];
GO.forEach(g=>{const b=document.createElement('button');b.innerHTML='<i></i>'+g[4];b.onclick=()=>travel(g[0],g[1]);ways.append(b);g.b=b});
const L={mx:0,my:0,dolly:0,on:0,glow:.6},LP=S.map(()=>new Float32Array(36)),EACH=1.35,TOTAL=6.55;
// [scroll, place]: every garden takes the same length of scroll, and in each the walk slows down while the sun moves
const WAY=[[0,0],...S.flatMap((s,i)=>[[.25+i*EACH,i+.2],[.95+i*EACH,i+.6]]),[TOTAL,4.7]],along=(v,x,y)=>{const i=Math.max(1,WAY.findIndex(q=>v<=q[x])),[a,b]=[WAY[i-1],WAY[i]];return a[y]+(v-a[x])/(b[x]-a[x])*(b[y]-a[y])},
  warp=t=>along(Math.min(t,TOTAL),0,1),unwarp=p=>along(p,1,0);
let view,ready=false,shown=-1,jump=null,cur=0,placed=0,pt=null,over=false;
// a title lights up letter by letter in the middle of the picture, where you are looking, then moves to its corner
const letters=e=>{e.setAttribute('aria-label',e.textContent.replace(/\s+/g,' ').trim());const go=n=>[...n.childNodes].forEach(t=>{if(t.nodeType==3){if(t.data.trim())t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map(w=>{if(!w.trim())return ' ';const b=document.createElement('b');b.setAttribute('aria-hidden','true');b.innerHTML=[...w].map(c=>`<b>${c}</b>`).join('');return b}))}else go(t)});go(e);return [...e.querySelectorAll('b>b')]};
const T=calm?[]:caps.map(c=>{const h=c.querySelector('h1,h2');return {c,h,l:letters(h),f:c.querySelectorAll('.f')}});let say;
function show(i){if(i==shown)return;const was=T[shown];shown=i;say?.kill();T.forEach(t=>{if(t!=was)t.c.classList.remove('on')});
  if(was){gsap.killTweensOf([was.h,...was.l,...was.f]);gsap.to([was.h,...was.f],{autoAlpha:0,duration:.35,ease:'power2.in',overwrite:true,onComplete:()=>was.c.classList.remove('on')})}
  stage.classList.remove('told');const t=T[i];if(!t){stage.classList.remove('saying');return}
  gsap.killTweensOf([t.h,...t.l,...t.f]);gsap.set(t.h,{x:0,y:0,scale:1,autoAlpha:1});gsap.set(t.f,{autoAlpha:0});gsap.set(t.l,{opacity:0});t.c.classList.add('on');stage.classList.add('saying');
  const r=t.h.getBoundingClientRect(),s=stage.getBoundingClientRect(),k=Math.min(small?1.12:1.3,(innerWidth-40)/r.width),n=t.l.length;
  gsap.set(t.h,{x:innerWidth/2-r.left-r.width/2,y:s.top+s.height*.44-r.top-r.height/2,scale:k});
  say=gsap.timeline().fromTo(t.l,{opacity:0,y:'.32em',color:'#ffb45e'},{opacity:1,y:0,duration:.8,ease:'power3.out',stagger:.75/n},.1).to(t.l,{color:'#fff',duration:.9,ease:'sine.inOut',stagger:.75/n},.55)
    .to(t.h,{x:0,y:0,scale:1,duration:1.25,ease:'power3.inOut'},1.65).add(()=>stage.classList.remove('saying'),1.9).fromTo(t.f,{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.8,ease:'power2.out'},2.55).add(()=>stage.classList.add('told'),2.7)}
const span=()=>walk.offsetHeight-innerHeight,wAt=(pos,n)=>cl((pos-n+.38)/1.38)*.5*(S[n].s||1),far=()=>[L.mx*.022,L.my*.014];
function travel(a,b){if(jump||!view.tex[S[b].k])return;show(-1);jump={a,b,m:0,n:dark(at_),sun:sunAt(pose(at_),at_,far()),hz:S[a].hz,wa:wAt(at_,a),wb:.02};
  gsap.to(jump,{m:1,wa:'+=.32',wb:wAt(b+.1,b),duration:2,ease:'power2.inOut',onComplete(){getLenis()?.scrollTo(walk.offsetTop+unwarp(b+.1)/TOTAL*span(),{immediate:true,force:true});at_=b+.1;setTimeout(()=>{jump=null},60)}})}
let at_=0;
// how high the day stands in a garden: 0 night, 1 full day. The sun is drawn where it stands, on its way up or down
const [FROM,TO]=[.2,.6],high=pos=>{const i=Math.min(END,Math.floor(pos)),f=pos-i,p=cl((f-FROM)/(TO-FROM));return S[i].up?p:1-p};let clear=0;
function sunAt(A,pos,mo){const p=high(pos);if(p<=0||!A.up&&p>=1)return;const h=cl((p-.16)/.84),[x0,x1,y0,y1]=A.sun,q=view.sky(A,x0+(x1-x0)*h,y0+(y1-y0)*Math.pow(h,.85),mo);clear+=(q[2]-clear)*.25;
  return [q[0],q[1],sm(cl(p/.2))*(A.up?1:sm(cl((1-p)/.18))),h,clear*sm(cl((p-.14)/.12))]}
const dark=pos=>1-sm(cl(high(pos)/.72)),pose=pos=>{const i=Math.min(END,Math.floor(pos));return {...S[i],w:wAt(pos,i)+(i?0:L.dolly-.137),...(small&&!i&&{w:wAt(pos,0)+L.dolly-.137+pos*.1,z:1+pos*.42})}}; // the airport stands far off, so on a narrow screen you walk further towards it
function frame(){
  const t=walk.getBoundingClientRect();if(t.bottom<0||!view)return;
  if(jump){GO.forEach(g=>g.b.classList.remove('on'));view.draw({...S[jump.a],w:jump.wa},{...S[jump.b],w:jump.wb},sm(jump.m),far(),{night:jump.n,on:1,lamps:LP[jump.a],glow:jump.a?0:L.glow*jump.n,nightB:S[jump.b].up?1:0,sun:jump.sun,hz:jump.hz});return}
  const pos=at_=warp(cl(-t.top/span())*TOTAL),i=Math.min(END,Math.floor(pos)),f=pos-i,m=i<END?sm(cl((f-.62)/.38)):0,A=pose(pos),B=i<END?{...S[i+1],w:wAt(pos,i+1)}:null,mo=far(),n=dark(pos),lamps=LP[i];
  if(i!=cur){cur=i;lamps[2]=0}
  stage.classList.toggle('isday',n<.35);const sun=sunAt(A,pos,mo);stage.classList.toggle('sunny',!!sun&&n<.97);const can=!touch&&(!i||i==LAMP)&&n>.5&&m<.1&&over&&ready;stage.classList.toggle('canlight',can);
  const got=view.tex[S[i].k]; // a quick scroll can arrive before the photo has
  if(pt&&got&&n>.05){const h=view.hit(A,pt[0],pt[1],mo),q=lamps[2]?.16:1;lamps[0]+=(h[0]-lamps[0])*q;lamps[1]+=(h[1]-lamps[1])*q;lamps[2]+=(h[2]-lamps[2])*q}
  lamps[3]+=((can?i?1.15:3.4:0)-lamps[3])*.08;
  view.draw(A,B,m,mo,{night:n,on:i?1:L.on,lamps:i==LAMP-1?LP[LAMP]:lamps,lampB:i==LAMP-1,glow:i?0:L.glow*n,sweep:!i&&L.on<1,nightB:B?.up?1:0,sun,hz:A.hz});
  if(ready)show(m>.62?i+1:m>.12?-1:i);
  GO.forEach(g=>{g.b.classList.toggle('on',ready&&g[0]==i&&shown==i&&!!view.tex[S[g[1]].k]);if(g[0]!=i||!got)return;const [x,y]=view.spot(A,g[2],g[3],mo),bw=g.b.offsetWidth||150;g.b.style.transform=`translate(${Math.round(cl(x*innerWidth-15,12,innerWidth-bw-12))}px,${Math.round(y*stage.offsetHeight-22)}px)`})
}
function place(x,y){ // a lamp stays where you put it, in 3D
  if(jump||cur&&cur!=LAMP||!view.tex[S[cur].k]||dark(at_)<.5||at_-cur>.62&&cur<END)return;const h=view.hit(pose(at_),x,y,far());if(h[2]<.06)return;
  const lamps=LP[cur],i=1+placed++%8,o={v:0};lamps[i*4]=h[0];lamps[i*4+1]=h[1];lamps[i*4+2]=h[2];gsap.to(o,{v:cur?.85:2.4,duration:.9,ease:'power2.out',onUpdate:()=>lamps[i*4+3]=o.v})}
startFilm($('.film'));
const open=()=>{root.classList.add('opened');count.tell=null;getLenis()?.start()};

(async()=>{
  if(calm){root.classList.add('calm');return}
  if(touch)$('.ck').textContent='Tap';
  try{
    // preparing the 3D view holds the screen up for a moment, so it is done first; the line sets off after it and never stutters
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),fresh=!root.classList.contains('opened');
    if(fresh){getLenis()?.stop();opening.addEventListener('wheel',e=>e.preventDefault(),{passive:false});fetchEarly(S.map(s=>s.k),small)}
    view=new Depth(stage.querySelector('canvas'),touch?18:28,true);
    let fine=1;const fit=()=>view.size(innerWidth,stage.offsetHeight,fine*Math.min(devicePixelRatio,1.5,Math.max(.8,Math.sqrt(2e6/innerWidth/stage.offsetHeight))));fit();addEventListener('resize',fit);
    if(fresh){await view.ready;opening.classList.add('go');(count.tell=()=>opening.style.setProperty('--p',.2+.8*count.n/15))()}
    // open only when all five gardens are here and have been drawn once, so nothing stalls the first scroll.
    // On slow internet: after 8 seconds the airport alone is enough, and nobody waits longer than 13.
    const first=view.load('apday',small),rest=Promise.all(S.slice(1).map(s=>view.load(s.k,small))),
      all=Promise.all([first,rest]).then(async()=>{for(let i=0;i<END;i++){view.draw({...S[i],w:0},{...S[i+1],w:0},.5,[0,0],{night:S[i].up?0:1,nightB:S[i+1].up?1:0,on:1,lamps:LP[i]});await wait(30)}});
    rest.catch(()=>{});all.catch(()=>{});
    let cut;if(fresh){
      await Promise.race([all,wait(8000).then(()=>first),wait(13000)]);
      opening.style.setProperty('--d','1.3s');opening.style.setProperty('--p',1);if(view.tex.apday){L.dolly=.16;caps[0].classList.remove('on');root.classList.add('gl');frame();cut=true}await wait(1400);if(cut)opening.classList.add('cut');open()}
    await first;
    root.classList.add('gl');gsap.ticker.add(frame);
    // on a slower computer the picture is drawn a little less finely instead of stuttering
    let late=0;gsap.ticker.add((t,ms)=>{if(ms>200||walk.getBoundingClientRect().bottom<0)return;late=Math.max(0,late+(ms>19?1:-1));if(late>40&&fine>.75){fine*=.9;late=0;fit()}});
    const mx=gsap.quickTo(L,'mx',{duration:1.4,ease:'power3.out'}),my=gsap.quickTo(L,'my',{duration:1.4,ease:'power3.out'});
    if(touch)gsap.to(L,{mx:.7,duration:5,ease:'sine.inOut',yoyo:true,repeat:-1});
    else addEventListener('pointermove',e=>{const x=e.clientX/innerWidth,y=e.clientY/innerHeight;mx(x*2-1);my(y*2-1);pt=[x,y];over=!!e.target.closest('.stage')&&!e.target.closest('button')});
    stage.addEventListener('click',e=>{if(!e.target.closest('button,a'))place(e.clientX/innerWidth,(e.clientY-stage.getBoundingClientRect().top)/stage.offsetHeight)});
    // the airport comes out of the dark behind its own roofline: the lights run along the building, flare, and the camera draws back over the lawn
    if(cut)gsap.timeline().to(L,{dolly:.05,duration:5,ease:'power3.out'},.5).to(L,{on:1,duration:2.1,ease:'sine.inOut'},.35)
      .to(L,{glow:1.8,duration:1.5,ease:'power2.in'},.5).to(L,{glow:.6,duration:2.2,ease:'power2.out'},2).add(()=>{ready=true;show(0)},2.5).add(()=>opening.remove(),2.6);
    else gsap.timeline().fromTo(L,{dolly:-.05},{dolly:.05,duration:7,ease:'power2.out'},0).to(L,{on:1,duration:5,ease:'power2.in'},.3).add(()=>{ready=true;show(0)},1.3);
    await all;
  }catch(e){console.error(e);root.classList.add('calm');open()}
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
  /* from the first visit to the garden: a bead of light runs along the line, and every step flows out of the line as it passes. The scroll drives it, back as well */
  {const how=$('.how'),ol=how.querySelector('.steps'),li=[...ol.children],down=innerWidth<=800,T=down?.62:.8,gold='#b87a2e';
    const split=(e,by)=>{e.setAttribute('aria-label',e.textContent);if(e.tagName=='P')e.setAttribute('role','text');e.innerHTML=e.textContent.split(' ').map(w=>by?`<b aria-hidden="true" style="white-space:nowrap">${[...w].map(c=>`<b>${c}</b>`).join('')}</b>`:`<b aria-hidden="true">${w}</b>`).join(' ');return [...e.querySelectorAll(by?'b>b':'b')]};
    const say=split(how.querySelector('.say')),bead=document.createElement('i');bead.className='bead';bead.setAttribute('aria-hidden','true');
    const tl=gsap.timeline({scrollTrigger:{trigger:how.querySelector('.say'),start:'top 86%',endTrigger:how.querySelector('.btn'),end:'bottom 72%',scrub:.7}});
    tl.fromTo(say,{autoAlpha:0,y:46},{autoAlpha:1,y:0,duration:1.1,ease:'power3.out',stagger:.09},0).fromTo(say,{color:gold},{color:'#1d1f1c',duration:1.2,stagger:.09},.35);
    li.forEach((s,i)=>{const at=.7+i*T,h=split(s.querySelector('h3'),true),p=split(s.querySelector('p'));gsap.set([...h,...p],{autoAlpha:0});gsap.set(s,{'--d':0,'--o':0,'--l':0});
      tl.fromTo(s,{'--d':0,'--o':0},{'--d':1,duration:.6,ease:'back.out(2.4)'},at).to(s,{'--o':1,duration:1.1,ease:'power2.out'},at)
        .fromTo(s,{'--l':0},{'--l':1,duration:T,ease:'none'},at)
        .fromTo(h,{autoAlpha:0,y:-26},{autoAlpha:1,y:0,duration:.8,ease:'power3.out',stagger:.032},at+.06).fromTo(h,{color:gold},{color:'#1d1f1c',duration:1,stagger:.032},at+.35)
        .fromTo(p,{autoAlpha:0,y:-12},{autoAlpha:1,y:0,duration:.75,ease:'power2.out',stagger:.035},at+.3)});
    li[0].append(bead);gsap.set(say,{autoAlpha:0});const run={v:0},end=.7+li.length*T;
    tl.fromTo(bead,{opacity:0,scale:.3},{opacity:1,scale:1,duration:.25},.7).to(run,{v:1,duration:end-.7,ease:'none',onUpdate:()=>gsap.set(bead,{[down?'y':'x']:run.v*(down?ol.offsetHeight-14:ol.offsetWidth)})},.7).to(bead,{opacity:0,scale:2.4,duration:.6,ease:'power2.out'},end)
      .fromTo(how.querySelector('.btn'),{autoAlpha:0,y:-22},{autoAlpha:1,y:0,duration:.9,ease:'power3.out'},end-.25)}
  /* headings rise, plants grow, the title comes up behind the tree */
  $$('.up').forEach(h=>{h.innerHTML=`<span class="ln"><span>${h.innerHTML}</span></span>`;gsap.from(h.querySelector('.ln>span'),{yPercent:115,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 86%'}})});
  gsap.from('.shelf img',{yPercent:104,duration:1.7,ease:'expo.out',stagger:.13,scrollTrigger:{trigger:'.shelf',start:'top 72%'}});
  $$('.shelf figure').forEach(f=>f.addEventListener('pointerenter',()=>gsap.timeline().to(f.querySelector('img'),{rotation:2.6,duration:.35,ease:'sine.out'}).to(f.querySelector('img'),{rotation:-1.5,duration:.5,ease:'sine.inOut'}).to(f.querySelector('img'),{rotation:0,duration:.7,ease:'sine.inOut'})));
  gsap.fromTo('.contact .title',{y:()=>innerHeight*.62},{y:0,ease:'none',scrollTrigger:{trigger:'.contact',start:'top 65%',end:'bottom bottom',scrub:.8,invalidateOnRefresh:true}});
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
}

/* what we make: the four columns drift past each other, long and short photos open up or down, names are written in */
if(!calm){
  const wide=innerWidth>1000;
  $$('.made article').forEach((a,i)=>{const up=i%2?-1:1,delay=wide?i*.12:0;
    if(wide)gsap.fromTo(a,{y:44*up},{y:-44*up,ease:'none',scrollTrigger:{trigger:'.made',start:'top bottom',end:'bottom top',scrub:.8}});
    a.querySelectorAll('figure').forEach(f=>gsap.fromTo(f,{clipPath:up>0?'inset(100% 0% 0% 0%)':'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'power3.inOut',delay,scrollTrigger:{trigger:f,start:'top 92%',once:true}}));
    const t=a.querySelector('.made__t');
    gsap.timeline({delay,scrollTrigger:{trigger:t,start:'top 88%',once:true}}).fromTo(t.querySelector('span'),{'--f':'0%'},{'--f':'112%',duration:1.5,ease:'power2.inOut'}).fromTo(t.lastElementChild,{autoAlpha:0},{autoAlpha:1,duration:.9},.7)});
  // the words on the bare land come up from behind the wall
  gsap.from('.film__now b',{yPercent:135,ease:'power2.out',stagger:.16,scrollTrigger:{trigger:'.film__box',start:'top 72%',end:()=>innerWidth>innerHeight?'top 32%':'top 45%',scrub:.6}});
}
