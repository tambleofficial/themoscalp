(() => {
  'use strict';
  const mobile = matchMedia('(max-width:759.98px)');
  const q = (root,s) => root?.querySelector(s), qa=(root,s)=>[...(root?.querySelectorAll(s)||[])];
  const section=n=>document.querySelector('section[data-screen-label="'+n+'"]');
  const used=new WeakSet();
  const titles={'08 Case':'작업 사례','Recognition':'수상과 인증','Space':'작업실 사진','04 Dot + Reels':'인스타그램 영상','02 Learn':'교육 내용','08b Academy Record':'교육 활동','10 Student Voice':'수강생 후기','11 Reviews':'방문 후기','Review':'방문 후기'};
  const CHEV={prev:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5 5 8l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',next:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
  const rails=new Map();
  function rail(el,label) {
    if(!el||el.children.length<2)return;
    el.dataset.tmsRail='';
    if(rails.has(el)){rails.get(el).update();return;}
    const host=el.parentElement;if(!host)return;
    if(getComputedStyle(host).position==='static')host.style.position='relative';
    const nav=document.createElement('div');nav.className='tms-rail-nav';
    const mk=dir=>{const b=document.createElement('button');b.type='button';b.className='tms-rail-arrow';b.dataset.dir=dir;b.innerHTML=CHEV[dir];b.setAttribute('aria-label',label+(dir==='prev'?' 이전':' 다음'));return b;};
    const prev=mk('prev'),next=mk('next');const count=document.createElement('span');count.className='tms-rail-count';count.setAttribute('aria-live','polite');
    nav.append(prev,next,count);host.appendChild(nav);
    el.tabIndex=0;el.setAttribute('aria-label',label);
    const cards=()=>[...el.children];let at=0,raf=0;
    function update(){
      if(!nav.isConnected)host.appendChild(nav);
      const list=cards();if(!list.length)return;
      const er=el.getBoundingClientRect(),hr=host.getBoundingClientRect();
      at=list.reduce((m,c,i)=>Math.abs(c.getBoundingClientRect().left-er.left)<Math.abs(list[m].getBoundingClientRect().left-er.left)?i:m,0);
      count.textContent=(at+1)+' / '+list.length;prev.disabled=at===0;next.disabled=at>=list.length-1;
      nav.style.setProperty('--tms-nav-l',Math.round(er.left-hr.left)+'px');nav.style.setProperty('--tms-nav-w',Math.round(er.width)+'px');
      const card=list[at];const media=card.querySelector('image-slot,iframe,img,[style*="aspect-ratio"]')||card;const mr=media.getBoundingClientRect();
      const top=mr.top-hr.top,h=Math.min(mr.height||300,460);
      nav.style.setProperty('--tms-nav-y',Math.round(top+h/2)+'px');nav.style.setProperty('--tms-count-y',Math.round(top+10)+'px');
    }
    const go=d=>{const c=cards()[at+d];if(!c)return;el.scrollTo({left:el.scrollLeft+c.getBoundingClientRect().left-el.getBoundingClientRect().left,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});};
    prev.onclick=()=>go(-1);next.onclick=()=>go(1);
    el.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update);},{passive:true});
    el.addEventListener('keydown',e=>{if(e.target!==el||!mobile.matches)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowLeft'?-1:1);}});
    addEventListener('resize',()=>requestAnimationFrame(update),{passive:true});
    rails.set(el,{update});update();setTimeout(update,700);setTimeout(update,2000);
  }
  function layout(){
    if(!mobile.matches)return;
    const kr={'CROWN':'정수리','PART':'가르마','HAIRLINE':'헤어라인 · M자','SHAVED':'삭발 디자인','DENSITY':'전체 숱 보강','EXISTING':'기존 SMP','COLOR':'색상 설계','FAQ':'자주 묻는 질문'};
    for(const a of qa(section('SMP Hero'),'[data-tms-smp-nav] a')){const t=a.lastElementChild?.textContent.trim();if(kr[t]){a.dataset.tmsLabel=kr[t];a.setAttribute('aria-label',kr[t]);}}
    for(const [label,name] of Object.entries(titles)){
      const s=section(label);if(!s)continue;
      let el=q(s,'[data-mx~=swipe]');
      if(label==='11 Reviews'||label==='Review'){
        const fig=q(s,'figure');el=fig?.parentElement;
        if(el?.parentElement){el.parentElement.dataset.tmsReviewTrack='';[...el.parentElement.children].filter(c=>c!==el && c.querySelector('figure')).forEach(c=>c.setAttribute('data-tms-duplicate',''));}
      }
      rail(el,name);
    }
    for(const label of ['Philosophy','Design Standard','Recognition','Space','02 Where','03 Directors','08 Case','09 Process','06 Control','07 Density','Steps','Contact Guide','05 Curriculum','06 Format']){
      const s=section(label);if(!s)continue;
      for(const e of qa(s,':scope > div > div[style*="justify-self: end"],:scope > div > div > div[style*="justify-self: end"],:scope > div > div > p[style*="justify-self: end"]')) e.dataset.tmsLeft='';
    }
  }
  let topBtn=null;
  function topButton(){
    if(!mobile.matches)return;
    if(!topBtn){topBtn=document.createElement('button');topBtn.type='button';topBtn.className='tms-top-btn';topBtn.textContent='위로';topBtn.setAttribute('aria-label','맨 위로 이동');topBtn.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(topBtn);
      addEventListener('scroll',()=>{if(scrollY>1200)topBtn.setAttribute('data-on','');else topBtn.removeAttribute('data-on');requestAnimationFrame(avoid);},{passive:true});}
  }
  function avoid(){
    if(!topBtn||!topBtn.hasAttribute('data-on'))return;
    topBtn.style.bottom='';
    const r=topBtn.getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    if(hit&&hit!==topBtn&&hit.closest('.tms-mobile-rail-controls,button,a')) topBtn.style.bottom=(innerHeight-r.top+14)+'px';
  }
  let frame=0;function schedule(){if(frame||!mobile.matches)return;frame=requestAnimationFrame(()=>{frame=0;layout();topButton();});}
  new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-tms-on']});
  mobile.addEventListener('change',schedule);addEventListener('load',schedule);let lastChk=0;addEventListener('scroll',()=>{const n=Date.now();if(mobile.matches&&n-lastChk>700){lastChk=n;schedule();}},{passive:true});schedule();[350,1100,2600].forEach(x=>setTimeout(schedule,x));
})();