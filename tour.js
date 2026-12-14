(() => {
  const $ = selector => document.querySelector(selector);
  const hero = $('.hero');
  const canvas = $('#space');
  const copy = $('.copy');
  const category = $('.category');
  const headline = $('.headline');
  const summary = $('.summary');
  const action = $('.cta');
  const actionText = $('.cta span');
  const tryIt = $('.try');
  const tryLabel = $('.try span');
  const caption = $('.event');
  const area = $('.intro');
  const controls = $('.worlds');
  const motion = $('#motion');
  const expand = $('#expand');
  const chooser = $('#scenes');
  const menu = $('.project-link');
  const simulation = $('#simulation');
  const preview = $('.product-view');
  const toggle = $('.view-toggle');
  const labLink = $('.lab-live');
  const diagram = createDiagram();
  const narrow = matchMedia('(max-width: 740px), (max-aspect-ratio: 4/5)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const pad = n => String(n).padStart(2,'0');
  const scenes = [
    {
      slug:'overview', name:headline.textContent, feature:'Distributed systems',
      category:category.textContent, summary:summary.textContent,
      action:actionText.textContent, url:action.getAttribute('href'),
      accent:'#c4afff', hue:[.48,.21,.97], angle:.39, tilt:.255, radius:1,
      events:['A client submits a job','The API accepts the job','The queue holds the job','A worker runs the job']
    },
    {
      slug:'sleepapi', feature:'HTTP retries',
      hue:[1,.34,.11], angle:-.24, tilt:.48, radius:1.16,
      events:['First attempt · 503 Service Unavailable','First retry · 503 Service Unavailable','Second retry · 200 OK']
    },
    {
      slug:'seeruntime', feature:'Tokio work stealing',
      hue:[.06,.7,1], angle:-.32, tilt:.42, radius:.92,
      events:['Worker A has four queued tasks','Worker B takes two tasks from A','Each worker now has two queued tasks']
    },
    {
      slug:'daedlo', feature:'Roots check-in',
      hue:[.04,.84,.53], angle:0, tilt:.25, radius:.95,
      events:['Save a Roots check-in','The reply never arrives','Retry with the same request ID','One matching check-in after reload']
    },
    {
      slug:'stoplight', feature:'Request interception',
      hue:[1,.055,.14], angle:0, tilt:.25, radius:1,
      events:['Browser sends POST /api/notes','Stoplight holds the request for editing','Edited request continues to the API']
    },
    {
      slug:'rusta-pitest', feature:'Concurrent requests',
      hue:[1,.56,.035], angle:0, tilt:.25, radius:.99,
      events:['Concurrent clients send requests to four endpoints']
    },
    {
      slug:'ebpf-tracker', feature:'API retry trace',
      hue:[.09,.29,1], angle:0, tilt:.25, radius:.95,
      events:['Node.js · PID 560 · fd 23','First write · 179 bytes at +399 ms','Retry · 179 bytes at +405 ms']
    }
  ].map(scene => {
    const project = projects.find(p => p.slug === scene.slug);
    return project ? {...scene, ...project, url:project.live} : scene;
  });
  let draw, current=-1, pending=0, direction=1, phase=1;
  let time=0, elapsed=.375, previous=0, frameId=0;
  let paused=reduced.matches, visible=true, expanded=false, focus=0;
  let x=0, y=0, mx=0, my=0, yaw=0, pitch=0, spin=0, drag=null;
  let example=null, targetLab=false;

  function route(i,lab=false) {
    return '#scene/'+scenes[i].slug+(lab?'/demo':'');
  }
  function parse(hash) {
    if (hash==='#home' || !hash) return {index:0,lab:false};
    const [,slug,mode] = hash.match(/^#scene\/([a-z-]+)(?:\/(demo))?$/) || [];
    const index = scenes.findIndex(scene=>scene.slug===slug);
    return index<0 ? null : {index,lab:mode==='demo'};
  }

  scenes.forEach((s,i)=>{
    const link=document.createElement('a');
    link.href=route(i);
    link.style.setProperty('--tone',s.accent);
    link.innerHTML='<span>'+pad(i+1)+'</span><strong>'+s.name+'</strong><small>'+s.feature+'</small>';
    link.onclick = e=>{
      if (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      chooser.close();
      go(i,false);
    };
    $('.scene-list').append(link);
  });

  function previewSite(open) {
    hero.classList.toggle('previewing',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.querySelector('span').textContent=open?'Back to 3D':'Preview site';
    preview.inert=!open;
    if (open) {
      $('.product-card img').src='./assets/sites/'+scenes[current].slug+'.webp';
    }
    invalidate();
  }
  toggle.onclick=()=>{
    if (pending!==current || phase<1) {
      phase=1;
      copy.style.opacity=1;
      copy.style.transform='';
      showScene(pending,targetLab);
    }
    if (!toggle.hidden) previewSite(preview.inert);
  };

  function updateTryLabel() {
    if (scenes[current].capture) tryLabel.textContent='Replay trace';
    else tryLabel.textContent=current || !draw ? 'Try simulation' : 'Explore in 3D';
  }

  function showScene(index,lab) {
    const scene=scenes[index];
    const changed=current!==index;
    current=index;
    if (changed) {
      elapsed = index===0 ? .375 : .04;
      yaw=pitch=spin=0;
      hero.style.setProperty('--accent',scene.accent);
      if (index) hero.style.setProperty('--poster','url("./assets/'+scene.slug+'-scene.webp")');
      hero.dataset.scene=scene.slug;
      $('.count').textContent=pad(index+1);
      $('.feature').textContent=scene.feature;
      category.textContent=scene.category;
      headline.textContent=scene.name;
      summary.textContent=scene.summary;
      actionText.textContent=scene.action;
      action.href=scene.url;
      labLink.href=scene.capture ? './projects/'+scene.slug+'/index.html#trace' : scene.url;
      labLink.textContent=scene.capture ? 'Inspect calls →' : index ? 'Live demo ↗' : 'Full story ↓';
      $('.sim-header span').textContent=scene.capture ? 'Test capture' : 'Simulation';
      if (index) {
        $('.product-site').href=scene.website;
        $('.product-site').setAttribute('aria-label','Visit the '+scene.name+' website');
        $('.product-case').href='./projects/'+scene.slug+'/index.html';
        $('.product-case').setAttribute('aria-label','Read the '+scene.name+' case study');
        $('.product-card img').alt=scene.name+' website preview';
      }
      // Match the tab order to the primary action shown on the left.
      if (index && action.nextElementSibling===tryIt) action.before(tryIt);
      if (!index && tryIt.nextElementSibling===action) action.after(tryIt);
      updateTryLabel();
      [...$('.scene-list').children].forEach((item,i)=>item.setAttribute('aria-current',String(i===index)));
    }
    toggle.hidden=!index||lab;
    const origin=document.activeElement;
    const fromArchive=origin.matches('.scene-jump,.technology-links a,.end-links a');
    const leaving=!lab&&example&&simulation.contains(origin);
    if (changed||Boolean(example)!==lab) {
      example=lab ? createExample(index,invalidate,scene.capture) : null;
      hero.classList.toggle('lab',lab);
      simulation.hidden=!lab;
    }
    if (!expanded && (fromArchive || leaving || (lab && origin===tryIt))) {
      (lab ? $('#leave') : index ? tryIt : action).focus({preventScroll:true});
    }
    invalidate();
  }

  // The URL always identifies the selected project, never a user's edited note.
  function go(index,lab,step=0,store=true) {
    if (!preview.inert) {
      if (preview.contains(document.activeElement)) toggle.focus({preventScroll:true});
      previewSite(false);
    }
    if (store && location.hash!==route(index,lab)) history.pushState(null,'',route(index,lab));
    pending=index;
    targetLab=lab;
    direction=step||Math.sign(index-current)||1;
    if (current===index || paused || !visible) {
      phase=1;
      copy.style.opacity=1;
      copy.style.transform='';
      showScene(index,lab);
    } else {
      phase=0;
    }
    if (!visible || hero.getBoundingClientRect().top < -2) hero.scrollIntoView({behavior:'instant'});
    invalidate();
  }
  function switchScene(step) {
    go((pending+step+scenes.length)%scenes.length,targetLab,step);
  }
  function followHash() {
    const target=parse(location.hash);
    if (!target) return;
    if (expanded) setExpanded(false);
    go(target.index,target.lab,0,false);
  }
  window.addEventListener('hashchange',followHash);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if (a && a.hash && a.hash===location.hash && a.origin===location.origin && parse(a.hash)) followHash();
  });
  menu.onclick=()=>{
    chooser.showModal();
    chooser.querySelector('[aria-current=true]').focus();
  };
  $('#scenes button').onclick=()=>chooser.close();
  chooser.addEventListener('click',e=>{ if(e.target===chooser) chooser.close(); });
  chooser.addEventListener('close',invalidate);
  let notification;
  $('#share').onclick=async()=>{
    const url=new URL(route(pending,targetLab),location.href);
    try {
      await navigator.clipboard.writeText(url.href);
      $('.notice').textContent='Scene link copied';
      clearTimeout(notification);
      notification=setTimeout(()=>$('.notice').textContent='',2100);
    } catch {
      window.prompt('Copy the link to this scene',url.href);
    }
  };
  $('#next').onclick=()=>switchScene(1);
  $('#prev').onclick=()=>switchScene(-1);
  tryIt.onclick=()=>go(current,true);
  $('#leave').onclick=()=>go(current,false);
  $('#run').onclick=()=>example.play(paused);

  function setPaused(state) {
    paused=state;
    motion.classList.toggle('paused',paused);
    motion.title=paused?'Play animation':'Pause animation';
    motion.setAttribute('aria-label',motion.title);
    invalidate();
  }
  function setExpanded(state) {
    if (!preview.inert) previewSite(false);
    expanded=state;
    hero.classList.toggle('expanded',state);
    expand.title=state?'Exit scene view':'Expand scene';
    expand.setAttribute('aria-label',expand.title);
    if (state) hero.scrollIntoView({block:'center',behavior:'instant'});
    invalidate();
  }

  motion.onclick=()=>setPaused(!paused);
  expand.onclick=()=>setExpanded(!expanded);
  document.addEventListener('keydown',e=>{
    if (chooser.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea,#request')) return;
    if (e.key==='Escape') {
      if (!preview.inert && visible) {
        previewSite(false);
        toggle.focus({preventScroll:true});
      } else if (expanded) setExpanded(false);
      else if (example&&visible) go(current,false);
      return;
    }
    if (!visible || hero.getBoundingClientRect().bottom<innerHeight*.45) return;
    if (!expanded && !example) {
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        switchScene(e.key==='ArrowLeft'?-1:1);
      }
      return;
    }
    switch(e.key) {
      case 'ArrowLeft': yaw-=.15; break;
      case 'ArrowRight': yaw+=.15; break;
      case 'ArrowUp': pitch=Math.max(-.25,pitch-.04); break;
      case 'ArrowDown': pitch=Math.min(.48,pitch+.04); break;
      default:return;
    }
    e.preventDefault();
    invalidate();
  });

  canvas.addEventListener('pointerdown', e=>{
    if (!e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    spin=0;
    drag=e;
  });
  hero.addEventListener('pointermove', e=>{
    if (drag && drag.pointerId===e.pointerId) {
      const dx=(e.clientX-drag.clientX)*.009;
      spin=clamp(1000*dx/Math.max(8,e.timeStamp-drag.timeStamp),-5,5);
      yaw+=dx;
      pitch=clamp(pitch+(e.clientY-drag.clientY)*.003,-.25,.48);
      drag=e;
      invalidate();
    } else if (e.pointerType==='mouse') {
      mx=2*e.clientX/canvas.clientWidth-1;
      my=1-2*(e.clientY-hero.getBoundingClientRect().top)/canvas.clientHeight;
    }
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  hero.addEventListener('pointerleave',()=>{mx=my=0;});

  function overview() {
    const scene=scenes[current];
    let eventTime=elapsed, control=0;
    if (current===4 && elapsed>.5) control=1;
    if (current===5) control=48;
    if (current===6) {
      control=Math.floor(elapsed*3);
      eventTime=(elapsed*3)%1;
    }
    const active=current===2 ? (elapsed<.37?0:elapsed<.73?1:2) :
      current===4 ? (elapsed<.4?0:elapsed<.6?1:2) : Math.floor(elapsed*scene.events.length);
    return {eventTime,control,active,message:scene.events[active]};
  }

  function paint() {
    const w=canvas.clientWidth, h=canvas.clientHeight, mobile=narrow.matches;
    if (!w || !h) return;
    const scale=canvas.width/w;
    const scene=scenes[current];
    const sample=example ? example.sample() : overview();
    const zoom=focus*focus*(3-2*focus);
    const travel=phase<.5 ? -phase*2 : (1-phase)*2;
    const flight=direction*travel**3;
    const transit=Math.abs(flight);
    let initial=mobile ? Math.min(w*.326,h*.168) : Math.min(w*.18,h*.307);
    const full=mobile?Math.min(w*.366,h*.274):Math.min(w*.245,h*.315);
    let top=h*.12, bottom=h*.85, baseY=mobile?h*.705:h*.495;
    if (example && !expanded) {
      top=mobile ? copy.offsetTop+copy.offsetHeight+6 : area.offsetTop;
      bottom=area.offsetTop+area.offsetHeight;
      if (mobile) baseY=(top+bottom)/2;
      initial=Math.min(initial,(bottom-top)*.37,w*(mobile?.277:.16));
    }
    const radius=(initial+(full-initial)*zoom)*scene.radius;
    const cx=w*(.5+(mobile?.01:.233)*(1-zoom))+radius*(flight*2.7+x*.035);
    const cy=baseY+(h*.49-baseY)*zoom-radius*(y*.04+.021*Math.sin(time*.49));
    const r=radius*(1-.82*transit);
    if (caption.textContent!==sample.message) caption.textContent=sample.message;
    const values={
      radius:r*scale, time, expanded:zoom, mobile:Number(mobile),transit,
      eventTime:sample.eventTime,control:sample.control,scale,
      turn:time*.115+yaw,
      tilt:clamp(scene.tilt+.085*Math.sin(time*.31)+y*.08+pitch,.06,.82),
      roll:scene.angle+.04*Math.sin(time*.24)+x*.05+.19*Math.sin(yaw)+flight*.46
    };
    if (draw) draw(current,scene.hue,[cx*scale,(h-cy)*scale],[x,y],values);
    const show = (example || (!draw && expanded)) && transit<.035 && (!expanded||zoom>.98);
    diagram(show?current:-1,{x:cx,y:cy,r,w,h,top,bottom},values,sample.active,!draw);
  }

  function invalidate() {
    if (!frameId && visible && !document.hidden && !chooser.open) frameId=requestAnimationFrame(frame);
  }
  function frame(now) {
    frameId=0;
    if (!visible || document.hidden || chooser.open) return;
    const dt=Math.min((now-previous)/1000,.08);
    previous=now;
    if (!paused) {
      time+=dt;
      elapsed=(elapsed+dt/(current===6?15:9))%1;
      example?.tick(dt);
      const ease=1-Math.exp(-dt*3.6);
      x+=(mx-x)*ease;
      y+=(my-y)*ease;
      if (!drag) {
        yaw+=spin*dt;
        spin*=Math.exp(-dt*3.6);
      }
    }
    focus=paused ? Number(expanded) : clamp(focus+dt*(expanded?1.15:-1.15),0,1);
    if (phase<1) {
      phase=paused ? 1 : Math.min(1,phase+dt/.95);
      const opacity=Math.min(1,Math.abs(phase-.5)*3.1);
      copy.style.opacity=opacity;
      copy.style.transform=opacity===1 ? '' : 'translateY('+((phase<.5?-1:1)*(1-opacity)*14)+'px)';
      if (phase>=.5 && (pending!==current || targetLab!==Boolean(example))) showScene(pending,targetLab);
    }
    paint();
    if (!paused && (phase<1 || (preview.inert && (draw || example || expanded || focus>0)))) invalidate();
  }

  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2700000/(w*h)));
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    invalidate();
  }
  function setRenderer(renderer) {
    draw=renderer;
    hero.classList.toggle('live',Boolean(draw));
    hero.classList.toggle('schematic',!draw);
    updateTryLabel();
    invalidate();
  }
  function startRenderer() {
    try { setRenderer(createOrbit(canvas)); }
    catch (error) { console.warn('Using the SVG diagram',error); setRenderer(null); }
    resize();
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    setRenderer(null);
  });
  canvas.addEventListener('webglcontextrestored',startRenderer);
  reduced.addEventListener('change',()=>setPaused(reduced.matches));
  document.addEventListener('visibilitychange',invalidate);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (!visible && expanded) setExpanded(false);
    invalidate();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  new ResizeObserver(invalidate).observe(copy);
  const initial=parse(location.hash) || {index:0,lab:false};
  pending=initial.index;
  targetLab=initial.lab;
  tryIt.hidden=menu.hidden=controls.hidden=false;
  showScene(pending,targetLab);
  setPaused(paused);
  startRenderer();
})();
