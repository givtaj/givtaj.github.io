// The controls drive the illustration and its captions from the same clock.
// No network traffic, shell commands or stored form data are involved.
function createExample(scene, invalidate, capture) {
  const inputs = document.querySelector('#inputs');
  const status = document.querySelector('#status');
  const details = document.querySelector('#details');
  const bar = document.querySelector('.progress div');
  const run = document.querySelector('#run');
  details.setAttribute('aria-live','polite');
  let elapsed = 0, running = false, held = false, delivered = false;
  let control = 0, title = 'Red light';
  // Replay these four events slowly, keeping the original offsets on screen.
  const calls = capture?.slice(1).map(record => ({
    ...record, offset: record.timestamp_unix_ms - capture[0].timestamp_unix_ms
  }));

  function change(value) {
    control = value;
    elapsed = 0;
    running = false;
    if (scene===5) details.setAttribute('aria-live','polite');
    invalidate();
  }
  function slider(label, min, max, step, initial, unit) {
    control = initial;
    const field = document.createElement('label');
    field.className = 'dial';
    const indicator = document.createElement('strong');
    const range = document.createElement('input');
    Object.assign(range, {type:'range', min, max, step, value:initial});
    range.setAttribute('aria-label', label);
    function show() {
      indicator.textContent = range.value + unit;
      range.setAttribute('aria-valuetext', indicator.textContent);
    }
    range.oninput = () => { show(); change(range.valueAsNumber); };
    show();
    field.append(label, indicator, range);
    inputs.append(field);
  }
  function options(label, items) {
    const group = document.createElement('div');
    group.className = 'choices';
    group.setAttribute('role','group');
    group.setAttribute('aria-label',label);
    items.forEach((text, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.setAttribute('aria-pressed',String(i===0));
      button.onclick = () => {
        for (const other of group.children) other.setAttribute('aria-pressed', String(other===button));
        change(i);
      };
      group.append(button);
    });
    inputs.append(group);
  }

  inputs.replaceChildren();
  run.removeAttribute('aria-disabled');
  let note;
  switch (scene) {
    case 1: slider('Response delay',100,1500,100,600,' ms'); break;
    case 3: options('API response after reload',['Matching read','Missing note']); break;
    case 4: {
      const field = document.createElement('label');
      field.className = 'note';
      note = document.createElement('input');
      Object.assign(note,{type:'text', maxLength:36, value:title, disabled:true, autocomplete:'off'});
      note.oninput = () => { title = note.value; control = Number(title!=='Red light'); invalidate(); };
      field.append('Note title',note);
      inputs.append(field);
      break;
    }
    case 5: slider('Concurrent clients',1,64,1,16,''); break;
    case 6: options('Trace segment',['Both','First try','Retry']); break;
  }

  // SleepAPI uses a fixed synthetic client with 200 ms and 400 ms retry waits.
  const duration = () => [4.5, (3*control+600)/1000, 1.6, 5, 1.25, 10, control ? 3 : 6][scene];
  function play(instant) {
    if (scene===4 && running) return;
    // The load counter changes ten times per second. Announce its final value only.
    if (scene===5) details.setAttribute('aria-live','off');
    if (scene===4 && !held) {
      delivered = false;
      title = note.value = 'Red light';
      control = 0;
    }
    if (scene===4) {
      note.disabled = true;
      run.setAttribute('aria-disabled','true');
    }
    elapsed = 0;
    running = true;
    tick(instant ? duration() : 0);
    invalidate();
  }
  function tick(dt) {
    if (!running) return;
    elapsed = Math.min(duration(), elapsed+dt);
    if (elapsed < duration()) return;
    running = false;
    if (scene===4) {
      delivered = held;
      held = !held;
      note.disabled = !held;
      run.removeAttribute('aria-disabled');
      if (held && document.activeElement===run && run.matches(':focus-visible')) {
        note.focus({preventScroll:true});
        note.select();
      }
    }
    if (scene===5) details.setAttribute('aria-live','polite');
  }

  function sample() {
    const progress = elapsed/duration(), done = progress>=1;
    let eventTime = progress, active = 0, message, info, button;
    switch (scene) {
      case 0: {
        const events = [
          ['Client submits a job','A browser sends a request to the API.'],
          ['API accepts the job','The API assigns a job ID and adds it to the queue.'],
          ['Job queued','The browser can continue while the job waits.'],
          ['Worker completes the job','The worker picks up the job and stores the result.']
        ];
        active = Math.min(3,Math.floor(progress*3+.45));
        [message,info] = events[active];
        if (!elapsed) message='Follow a background job';
        button = elapsed ? 'Replay request' : 'Send request';
        break;
      }
      case 1: {
        let ms = elapsed*1000;
        while (active < 2 && ms >= control+200*(active+1)) {
          ms -= control+200*(active+1);
          active++;
        }
        const wait = 200*(active+1);
        const arrived = done || ms>=control;
        eventTime = (active+.97*Math.min(1,ms/control))/3;
        message = !elapsed ? 'Two failures, then success' : done ? '200 OK · recovered' :
          'Attempt '+(active+1)+(arrived ? ' · 503 Service Unavailable' : ' · waiting for a reply');
        info = done ? '503 → 503 → 200 in '+duration().toFixed(1)+' s' :
          arrived ? 'Retry after '+wait+' ms' : 'The client waits 200 ms, then 400 ms between tries.';
        button = elapsed ? 'Run again' : 'Test retries';
        break;
      }
      case 2:
        eventTime = .37 + .36*progress;
        active = done ? 1 : 0;
        message = running ? 'Worker B takes two tasks' : done ? 'Work shared' : 'Worker B is idle';
        info = done ? 'A · 2 queued     B · 2 queued' : running ? 'A · 2 queued     2 in transit' : 'A · 4 queued     B · 0 queued';
        button = elapsed ? 'Replay transfer' : 'Steal two tasks';
        break;
      case 3: {
        active = Math.min(3,Math.floor(progress*4));
        const values = ['Save the check-in','Reply lost','Retry the same save','Reload and read the API'];
        message = !elapsed ? 'Will the retry create a duplicate?' : done ?
          (control ? 'Unknown · missing note' : 'Verified · one check-in') : values[active];
        info = done ? (control ? 'The API copy lacks the note. The stored note is intact.' :
          'Two requests, one matching record, no writes on reload.') :
          ['Good · “Took the long way home.”','The server saved it. Roots never got the reply.',
           'Both requests carry the same ID.','Compare the ID, date, feeling and note.'][active];
        button = elapsed ? 'Replay save' : 'Run check-in';
        break;
      }
      case 4:
        eventTime = delivered ? 1 : held ? (running ? .6+.4*progress : .5) : .4*progress;
        active = delivered ? 2 : held ? 1 : 0;
        message = delivered ? 'API received the note' : held ? (running ? 'Forwarding request' : 'Request paused') :
          running ? 'Sending to Stoplight' : 'POST /api/notes';
        info = delivered ? 'Received title · “'+title+'”' : held ?
          (running ? 'The note is on its way.' : 'Edit the title before releasing the request.') :
          'Intercept the note before it reaches the API.';
        button = delivered ? 'Try another note' : held ? 'Release request' : 'Pause request';
        break;
      case 5: {
        // One closed loop per client, 200 ms per response, no queueing.
        const rate = control*5;
        message = rate+' requests/s · simulated';
        info = !elapsed ? '200 ms per response, with no queueing.' :
          Math.floor((elapsed+.00001)*5)*control+' completed in '+elapsed.toFixed(1)+' s';
        button = elapsed ? 'Restart sample' : 'Run 10 s sample';
        active = -1;
        break;
      }
      case 6: {
        const count = control ? 2 : 4;
        const i = (control===2 ? 2 : 0) + Math.min(count-1,Math.floor(progress*count));
        const call = calls[i];
        const isWrite = call.kind==='write';
        active = isWrite ? (i<2 ? 1 : 2) : 0;
        eventTime = done ? 1 : progress*count % 1;
        message = !elapsed ? 'Node.js · PID '+call.pid : '+'+call.offset+' ms · '+call.kind+'(fd '+call.fd+')';
        info = !elapsed ? (control ? 'Connect and write to '+call.address : 'A lost reply to POST /notify triggers a retry.') :
          isWrite ? 'Linux accepted '+call.return_value+' bytes.' : call.address+' · EINPROGRESS';
        if (done && !control) {
          message = 'Two writes · '+(calls[3].offset-calls[1].offset)+' ms apart';
          info = 'Linux accepted '+call.return_value+' bytes twice. Delivery is unknown.';
        }
        button = elapsed ? 'Replay trace' : 'Play trace';
        break;
      }
    }
    const write = (node,text) => { if (node.textContent!==text) node.textContent=text; };
    write(run,button);
    write(status,message);
    write(details,info);
    bar.style.transform = 'scaleX('+progress+')';
    return {eventTime:Math.min(.99999,eventTime),control:scene===6 ? active : control,active,message};
  }
  return {play,tick,sample};
}
