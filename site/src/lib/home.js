// The home page: one bronze line runs along the real stone path in the photo, leaves it, and draws 2010.
import { gsap, ScrollTrigger } from './motion';
import { startFilm } from './film.js';
import { buildGarden } from './garden-build.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=$('.nh'),calm=root.classList.contains('calm'),small=innerWidth<=800;
startFilm($('.film'));
addEventListener('opened',()=>ScrollTrigger.refresh()); // the loading screen kept the lower pictures out of the page

/* the line (its length is a CSS variable: gsap rounds stroke-dashoffset itself to whole pixels, and here 1 is the whole line) */
{const ht=$('.ht'),stage=ht.querySelector('.ht__stage'),hold=ht.querySelector('.ht__hold'),pic=ht.querySelector('.ht__pic'),who=$('.who'),inn=who.querySelector('.who__in'),lines=who.querySelectorAll('.year__line path'),
    run=ht.querySelector('.ht__run'),svg=who.querySelector('.thread'),thread=svg.querySelector('path'),cl=gsap.utils.clamp(0,1);
  let way,cut=1,share=[1,0];
  // where the path leaves the photo, and the way from there to the first stroke of the 2, turning like the garden's own path
  const lay=()=>{
    way=[...ht.querySelectorAll('.ht__line')].find(p=>p.getBoundingClientRect().width);const len=way.getTotalLength(),vb=way.ownerSVGElement.viewBox.baseVal,k=pic.offsetWidth/vb.width,foot=pic.parentNode.offsetHeight,at=t=>{const p=way.getPointAtLength(t*len);return [pic.offsetLeft+p.x*k,pic.offsetTop+p.y*k]};
    let lo=0,hi=1;if(at(1)[1]<=foot)lo=1;else for(let i=0;i<18;i++){const m=(lo+hi)/2;at(m)[1]>foot?hi=m:lo=m}cut=lo||1;
    const E=[at(cut)[0],0],gap=stage.offsetHeight-foot;run.style.cssText=`left:${E[0]}px;top:${foot}px;height:${gap}px`;
    const o=inn.getBoundingClientRect(),y=who.querySelector('.year').getBoundingClientRect(),s=who.querySelector('.since').getBoundingClientRect(),T=[y.left-o.left+y.width*58/2327,y.top-o.top+y.height*708/739],gut=parseFloat(getComputedStyle(inn).paddingLeft);
    // two straight legs in the directions of the path, when they fit beside the words; otherwise one turn above them
    const d3=[-116,106],d2=[177,214],D=d3[0]*d2[1]-d3[1]*d2[0],a=(T[0]*d2[1]-T[1]*d2[0]-E[0]*d2[1])/D;let K=[E[0]+a*d3[0],a*d3[1]];
    if(a<.15||K[0]<gut*.5||K[1]>T[1]-40)K=[E[0]>T[0]?Math.max(14,T[0]-T[1]*.34):T[0]-70,Math.max(40,s.top-o.top-26)];
    svg.setAttribute('viewBox',`0 0 ${o.width} ${o.height}`);thread.setAttribute('d',`M${E[0]} -2L${K}L${T}`);
    const one=cut*len*k,two=gap;share=[one/(one+two),two/(one+two)];
    // the bronze keeps one thickness, whatever the size of the photo
    ht.style.setProperty('--w',(small?2.6:3.4)/k)};
  lay();
  if(calm){ht.classList.add('drawn')}else{
    const st={i:0,s:0,l:0,g:0},first=small?.8:.62;
    const draw=()=>{const f=first*st.i+(1-first)*st.s,p=cl(f/share[0])*cut,q=share[1]?cl((f-share[0])/share[1]):1;
      way.ownerSVGElement.style.setProperty('--p',1-p);run.style.transform=`scaleY(${q})`};
    // the trees go on parting with the scroll, and the hedge rises a little faster than the garden behind it
    const leaf=ht.querySelectorAll('.hs__leaf'),hs=ht.querySelector('.hs');
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hs,start:'top top',end:'bottom top',scrub:.5}}).to(st,{l:1},0);
    gsap.fromTo('.hg img',{yPercent:small?5:9},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.hg',start:'top bottom',end:'top 35%',scrub:.5}});
    // the garden from above is built by the scroll. Its pieces are cut quietly, after the opening has played
    let grow=()=>{},far=0;const done=()=>ht.classList.add('grown','lit');
    ScrollTrigger.create({trigger:stage,start:'top 82%',onEnter:()=>ht.classList.add('seen')});
    gsap.to(st,{g:1,ease:'none',scrollTrigger:{trigger:hold,start:'top 66%',end:'bottom bottom+=4%',scrub:.35}});
    // the garden follows the scroll, but never faster than the year 2010 writes itself (2.4 seconds from bare to full), however fast the scroll or late the pieces
    let ready=false;gsap.ticker.add((t,ms)=>{if(!ready||far>=st.g)return;far=hold.getBoundingClientRect().bottom<0?st.g:Math.min(st.g,far+Math.min(ms,50)/2400);st.i=cl(far/.62);grow(far);if(far>=.999)ht.classList.add('lit');draw()});
    let begun=0;const prepare=()=>{if(begun++)return;pic.querySelector('img').loading='eager';buildGarden(ht,{tall:way.ownerSVGElement.classList.contains('tall')}).then(f=>{grow=f;ready=true}).catch(()=>{done();ready=true})};
    addEventListener('load',()=>setTimeout(prepare,2300));if(document.readyState=='complete')setTimeout(prepare,2300);
    addEventListener('scroll',()=>{if(scrollY>innerHeight*.15)prepare()},{passive:true});
    // the photo's part while its foot is still in view, then the page's part, then the year: one stroke in the hand of the scroll
    const make=()=>gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hold,start:'bottom bottom',endTrigger:who,end:'top 52%',scrub:.35},onUpdate:draw})
      .to(st,{s:1,duration:.3},0).fromTo(thread,{'--o':1},{'--o':0,duration:.49},.3);
    make();draw();
    const p=$('.read'),own=$('.own'),li=[...own.children];
    p.setAttribute('aria-label',p.textContent);p.setAttribute('role','text');p.innerHTML=p.textContent.split(' ').map(x=>`<i aria-hidden="true"><b>${x}</b></i>`).join(' ');
    const words=p.querySelectorAll('b'),box=who.querySelector('.year__up'),y=+box.getAttribute('y'),h=+box.getAttribute('height');
    // once the line arrives the year writes itself, in about two and a half seconds; the scroll does not have to carry it
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:who,start:'top 50%',once:true}}).timeScale(4.2)
      .fromTo(lines,{'--o':1},{'--o':0,duration:2.2,stagger:.5,ease:'sine.inOut'},0)
      .fromTo(who.querySelector('.since'),{autoAlpha:0},{autoAlpha:1,duration:.8},.8)
      .fromTo(box,{attr:{y:y+h}},{attr:{y},duration:2.2,ease:'sine.inOut'},3)
      .fromTo(thread,{'--q':0},{'--q':1,duration:2.2,ease:'sine.inOut'},3) // the last of the line runs into the year
      .fromTo(words,{yPercent:118},{yPercent:0,duration:1.1,ease:'power3.out',stagger:.16},3.9)
      .fromTo(words,{color:'#a06a2c'},{color:'#1d1f1c',duration:1.3,stagger:.16},4.5)
      .fromTo(own,{'--w':0},{'--w':1,duration:2.2,ease:'sine.inOut'},6.6)
      .fromTo(li,{'--t':0},{'--t':1,duration:.5,stagger:.66},6.6)
      .fromTo(li.at(-1),{'--e':0},{'--e':1,duration:.5},8.6)
      .fromTo(li.map(x=>x.firstChild),{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.9,ease:'power2.out',stagger:.66},6.9)
      .to({},{duration:.7});
    const again=()=>{lay();draw()};ScrollTrigger.addEventListener('refresh',again);document.fonts.ready.then(again);
    // the front trees stir a little with the pointer, against each other, like branches in light wind
    new IntersectionObserver(([e])=>ht.classList.toggle('away',!e.isIntersecting)).observe(stage);
    const go={x:0,y:0};let was='',moving=false;
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){const qx=gsap.quickTo(go,'x',{duration:1.6,ease:'power3.out'}),qy=gsap.quickTo(go,'y',{duration:1.6,ease:'power3.out'});
      addEventListener('pointermove',e=>{if(scrollY>innerHeight)return;qx(e.clientX/innerWidth*2-1);qy(e.clientY/innerHeight*2-1)},{passive:true})}
    gsap.ticker.add(()=>{const now=[st.l,go.x,go.y].map(v=>v.toFixed(4)).join();if(now==was)return;was=now;
      leaf.forEach((l,i)=>{const d=i?1:-1;l.style.transform=`translate3d(${(d*st.l*22+go.x*(i?-.9:-1.5)).toFixed(3)}%,${(-st.l*7-Math.abs(go.y)*.8).toFixed(3)}%,0)`})});
  }
  if(calm)addEventListener('resize',lay)}

/* the rest of the page */
if(!calm){
  /* the gardens move by themselves; drag, swipe sideways or use the arrow keys to move them yourself */
  {const row=$('.row'),tr=$('.track'),btn=$('#still');[...tr.children].forEach(g=>{const c=g.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelectorAll('a').forEach(a=>a.tabIndex=-1);tr.append(c)});
    let from=0,far=false,x=0,v=0,held=null,paused=false,seen=false,W=0;const auto=small?-34:-58,fit=()=>{W=tr.scrollWidth/2};fit();addEventListener('resize',fit);
    new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(row);
    gsap.ticker.add((t,ms)=>{if(!seen)return;const d=Math.min(ms,50)/1000;if(!held){v+=((paused||looked?0:auto)-v)*(1-Math.exp(-d*2.6));x+=v*d}
      else if(performance.now()-held.t>90)v=0;
      x=gsap.utils.wrap(-W,0,x);tr.style.transform=`translate3d(${x}px,0,0)`});
    row.addEventListener('pointerdown',e=>{if(e.button)return;held={x:e.clientX,t:performance.now()};from=e.clientX;far=false;v=0});
    row.addEventListener('pointermove',e=>{if(!held)return;if(!far&&Math.abs(e.clientX-from)>6){far=true;row.setPointerCapture(e.pointerId);row.classList.add('held')}if(!far)return;const n=performance.now(),dx=e.clientX-held.x,dt=Math.max(n-held.t,4)/1000;x+=dx;v=v*.6+gsap.utils.clamp(-2600,2600,dx/dt)*.4;held={x:e.clientX,t:n}});
    const drop=()=>{held=null;row.classList.remove('held')};['pointerup','pointercancel'].forEach(k=>row.addEventListener(k,drop));
    // a finger is first held by the photo it touches: when the row takes it over, the photo's own "lost" is not the end of the drag
    row.addEventListener('lostpointercapture',e=>{if(e.target===row)drop()});row.addEventListener('pointerleave',()=>{if(!far)drop()});
    // a press opens the project, a drag does not. With the keyboard the row brings the chosen photo into view and waits
    row.addEventListener('click',e=>{if(far){e.preventDefault();far=false}},true);row.addEventListener('dragstart',e=>e.preventDefault());
    let looked=false;row.addEventListener('focusin',e=>{const g=e.target.closest('.g');if(!g||!e.target.matches(':focus-visible'))return;looked=true;row.scrollLeft=0;v=0;x=innerWidth*.08-g.offsetLeft});row.addEventListener('focusout',()=>{looked=false});
    row.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();x-=e.deltaX;v=0}},{passive:false});
    row.addEventListener('keydown',e=>{const k={ArrowLeft:1,ArrowRight:-1}[e.key];if(k){e.preventDefault();v=k*1100}});
    btn.onclick=()=>{paused=!paused;btn.textContent=paused?'Play':'Pause'}}
  /* how we do it: on wide screens the photos share one frame that stays, and each step brings its own */
  if(innerWidth>1000){const way=$('.way'),ol=way.querySelector('.way__steps'),li=[...ol.children],frame=document.createElement('div');frame.className='way__frame';
    const figs=li.map(l=>{const f=l.querySelector('figure'),ph=document.createElement('div');ph.className='ph';ph.append(f.querySelector('img'));f.prepend(ph);frame.append(f);return f});
    way.querySelector('.way__body').prepend(frame);way.classList.add('framed');
    // hidden photos would load only when shown, so all five are fetched while the section is still two screens away
    const near=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;near.disconnect();frame.querySelectorAll('img').forEach(m=>{m.loading='eager'})},{rootMargin:'200% 0px'});near.observe(way);
    const show=n=>{figs.forEach((f,i)=>{f.classList.toggle('in',i<=n);f.classList.toggle('now',i==n)});li.forEach((l,i)=>l.classList.toggle('now',i==n))};show(0);
    li.forEach((l,i)=>ScrollTrigger.create({trigger:l,start:'top 58%',onEnter:()=>show(i),onLeaveBack:()=>show(Math.max(0,i-1))}));
    gsap.fromTo(ol,{'--p':0},{'--p':1,ease:'none',scrollTrigger:{trigger:ol,start:'top 58%',end:'bottom 58%',scrub:.4}})}
  /* headings rise, plants grow, the title comes up behind the tree */
  $$('.up').forEach(h=>{h.innerHTML=`<span class="ln"><span>${h.innerHTML}</span></span>`;gsap.from(h.querySelector('.ln>span'),{yPercent:115,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 86%'}})});
  gsap.from('.shelf img',{yPercent:104,duration:1.7,ease:'expo.out',stagger:.13,scrollTrigger:{trigger:'.shelf',start:'top 72%'}});
  $$('.shelf figure').forEach(f=>f.addEventListener('pointerenter',()=>gsap.timeline().to(f.querySelector('img'),{rotation:2.6,duration:.35,ease:'sine.out'}).to(f.querySelector('img'),{rotation:-1.5,duration:.5,ease:'sine.inOut'}).to(f.querySelector('img'),{rotation:0,duration:.7,ease:'sine.inOut'})));
  gsap.fromTo('.contact .title',{y:()=>innerHeight*.62},{y:0,ease:'none',scrollTrigger:{trigger:'.contact',start:'top 65%',end:'bottom bottom',scrub:.8,invalidateOnRefresh:true}});
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
}

/* what we make: the four photos open one after the other, names are written in */
if(!calm){
  const wide=innerWidth>1000;
  $$('.made article').forEach((a,i)=>{const up=1,delay=wide?i*.1:0;
    a.querySelectorAll('figure').forEach(f=>gsap.fromTo(f,{clipPath:up>0?'inset(100% 0% 0% 0%)':'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'power3.inOut',delay,scrollTrigger:{trigger:f,start:'top 92%',once:true}}));
    const t=a.querySelector('.made__t');
    gsap.timeline({delay,scrollTrigger:{trigger:t,start:'top 88%',once:true}}).fromTo(t.querySelector('span'),{'--f':'0%'},{'--f':'112%',duration:1.5,ease:'power2.inOut'}).fromTo(t.lastElementChild,{autoAlpha:0},{autoAlpha:1,duration:.9},.7)});
  // the words on the bare land come up from behind the wall
  gsap.from('.film__now b',{yPercent:135,ease:'power2.out',stagger:.16,scrollTrigger:{trigger:'.film__box',start:'top 72%',end:()=>innerWidth>innerHeight?'top 32%':'top 45%',scrub:.6}});
}
