(() => {
  // Each project illustrates the save independently. No scenario calls an endpoint.
  const steps = {
    seeruntime: {
      part:'Worker',
      context:'Four tasks are waiting after the save. Worker B is idle. What if it takes two tasks from A?',
      cases:[
        ['Before', 'A · 4 tasks     B · 0 tasks', 'All four tasks are waiting in one queue.'],
        ['Steal two tasks', 'A · 2 tasks     B · 2 tasks', 'Both workers have work. All four tasks are still queued.']
      ]
    },
    stoplight: {
      part:'Browser',
      context:'The form says “Red light”. Pause the outgoing request and choose which title to send.',
      cases:[
        ['Keep original', 'Received “Red light”', 'The request body matches the title in the form.'],
        ['Edit JSON', 'Received “Green light”', 'Only the request changed. The form still says “Red light”.']
      ]
    },
    sleepapi: {
      part:'Email',
      context:'The email provider accepted the notification, but its reply never reached the worker.',
      cases:[
        ['Retry', '2 acceptances', 'The worker sends again. The provider accepts a second copy.'],
        ['Check receipt', '1 acceptance', 'The receipt confirms the first attempt. The worker skips the retry.']
      ]
    },
    'rusta-pitest': {
      part:'API',
      context:'The API stalls for one second. How long do 99% of requests take under each traffic pattern?',
      cases:[
        ['Wait for replies', '10 ms at p99', 'Waiting for each reply leaves fewer requests in the stall.'],
        ['Fixed rate', '960 ms at p99', 'Requests keep arriving during the stall. Their wait shows up in the results.']
      ],
      demo:['Compare the stall','https://rusta-pitest.givtaj.workers.dev/#simulation']
    },
    'ebpf-tracker': {
      part:'Trace',
      context:'The notification API retries after a lost reply. Compare the writes from Node.js on file descriptor 23.',
      cases:[
        ['First write', '+399 ms · 179 bytes', 'Linux accepted the bytes. The trace has no delivery receipt.'],
        ['Retry', '+405 ms · 179 bytes', 'The second write came 6 ms later. We still need a receipt to confirm delivery.']
      ]
    },
    daedlo: {
      part:'Storage',
      firstInTour:1,
      context:'The save reply never arrives. You retry with the same request ID. Compare two versions of the API response after reload.',
      cases:[
        ['Matching read', 'Verified · one record', 'The independent read matches the original entry. Reloading caused no extra writes.'],
        ['Missing note', 'Unknown · missing note', 'We removed the note from a copy of the response. The stored note is intact.']
      ]
    }
  };

  // Story order follows an edit from the browser to the final read after reload.
  const journey = ['stoplight','rusta-pitest','seeruntime','ebpf-tracker','sleepapi','daedlo']
    .map(slug => projects.find(project => project.slug === slug));
  const root = document.getElementById('request');
  const $ = selector => root.querySelector(selector);
  const model = $('.model');
  const controls = [...$('.scenarios').children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const guide = $('.guide');
  const motion = $('.flow-motion');
  const variants = journey.map(() => 0);
  let current = 0, board, visible = false, paused = reduced.matches;

  // A single optional pass through both outcomes. Manual interaction always
  // takes over, and leaving the page or the illustration cancels the timer.
  let timer;
  function endGuide() {
    clearTimeout(timer);
    timer = null;
    guide.classList.remove('playing');
    guide.querySelector('span').textContent = 'Play tour';
    guide.title = 'Watch all six examples';
  }
  function guideStep(i) {
    if (i===journey.length) return endGuide();
    const first = steps[journey[i].slug].firstInTour || 0;
    variants[i] = first;
    show(i);
    timer = setTimeout(() => {
      choose(1-first);
      timer = setTimeout(() => guideStep(i+1),4500);
    },5500);
  }
  guide.onclick = () => {
    if (timer) return endGuide();
    guide.classList.add('playing');
    guide.querySelector('span').textContent = 'End tour';
    guide.title = 'End the guided tour';
    guideStep(0);
  };
  root.addEventListener('click', e => {
    if (timer && !guide.contains(e.target)) endGuide();
  },true);
  root.addEventListener('focusin', e => {
    if (timer && !guide.contains(e.target)) endGuide();
  });

  function reveal(target) {
    if (!paused && visible && target.animate) {
      target.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    }
  }

  function choose(i) {
    variants[current] = i;
    const [, title, detail] = steps[journey[current].slug].cases[i];
    controls.forEach((button,j) => button.setAttribute('aria-pressed',String(i===j)));
    $('.readout strong').textContent = title;
    $('.readout p').textContent = detail;
    board?.select(journey[current].slug,i);
    reveal($('.readout'));
  }

  function show(index, updateURL = true) {
    current = (index + journey.length) % journey.length;
    const project = journey[current];
    const step = steps[project.slug];
    root.style.setProperty('--accent',project.accent);
    $('.step-number').textContent = '0'+(current+1)+' / 0'+journey.length;
    $('.step-name').textContent = project.name;
    $('.step-site').href = project.website;
    $('.step-site').setAttribute('aria-label',project.name+' website');
    $('.perspective h3').textContent = project.question;
    $('.situation').textContent = step.context;
    controls.forEach((button,i) => { button.textContent = step.cases[i][0]; });
    $('.open-demo span').textContent = step.demo?.[0] || project.action;
    $('.open-demo').href = step.demo?.[1] || project.live;
    $('.read-case').href = './projects/'+project.slug+'/index.html';
    for (const group of [$('.step-picker'),$('.nodes')]) {
      [...group.children].forEach((button,i) => button.setAttribute('aria-pressed',String(i===current)));
    }
    choose(variants[current]);
    if (updateURL) {
      reveal($('.perspective h3'));
      reveal($('.situation'));
      const hash = '#request/'+project.slug;
      if (!location.hash.startsWith('#request')) history.pushState(null,'',hash);
      else if (location.hash!==hash) history.replaceState(null,'',hash);
    }
  }

  journey.forEach((project,i) => {
    for (const group of [$('.step-picker'),$('.nodes')]) {
      const button = document.createElement('button');
      button.dataset.project = project.slug;
      button.type = 'button';
      button.textContent = group === $('.nodes') ? steps[project.slug].part : project.name;
      if (group === $('.nodes')) button.setAttribute('aria-label',button.textContent+' · '+project.name);
      button.style.setProperty('--tone',project.accent);
      button.onclick = () => show(i);
      group.append(button);
    }
  });
  $('.step-buttons button:first-child').onclick = () => show(current-1);
  $('.step-buttons button:last-child').onclick = () => show(current+1);
  controls.forEach((button,i) => { button.onclick = () => choose(i); });
  root.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    endGuide();
    event.preventDefault();
    const delta = event.key === 'ArrowLeft' ? -1 : 1;
    if (event.target.closest('.scenarios')) {
      choose(1-variants[current]);
      controls[variants[current]].focus({preventScroll:true});
      return;
    }
    show(current+delta);
    const group = event.target.closest('.step-picker,.nodes');
    if (group) group.children[current].focus({preventScroll:true});
  });

  function navigate() {
    if (timer) endGuide();
    const index = journey.findIndex(p => location.hash === '#request/'+p.slug);
    if (index < 0) return;
    show(index,false);
    root.scrollIntoView({behavior:'instant'});
  }
  $('.walkthrough').hidden = false;
  show(0,false);
  addEventListener('hashchange',navigate);
  navigate();

  function playback() {
    if (timer && (!visible || document.hidden)) endGuide();
    motion.classList.toggle('paused',paused);
    motion.title = paused ? 'Play flow' : 'Pause flow';
    motion.setAttribute('aria-label',motion.title);
    board?.play(visible && !paused && !document.hidden);
  }
  motion.onclick = () => { paused = !paused; playback(); };
  reduced.addEventListener('change',() => { paused = reduced.matches; playback(); });
  document.addEventListener('visibilitychange',playback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(model);

  function fallback() {
    board?.play(false);
    board = null;
    model.classList.add('poster');
    motion.hidden = true;
  }
  // Load the renderer only when the visitor approaches the story.
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const script = document.createElement('script');
    script.src = './assets/vendor/three.min.js';
    script.onerror = fallback;
    script.onload = () => {
      try {
        board = createRequestArt(System3D, model, projects);
        board.select(journey[current].slug,variants[current]);
        playback();
      } catch (error) {
        console.warn('Using the still architecture view',error);
        fallback();
      }
    };
    model.querySelector('canvas').addEventListener('webglcontextlost',fallback);
    document.head.append(script);
  }, {rootMargin:'160px'}).observe(model);
})();
