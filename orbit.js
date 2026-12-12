// WebGL network art for three project examples. All data is generated locally.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = document.querySelector('#space');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false });
  if (!gl) return; // The CSS poster and the rest of the portfolio work independently.

  const vertex = `#version 300 es
    out vec2 uv;
    void main() {
      uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(uv * 2. - 1., 0., 1.);
    }`;

  const common = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 pixel;
    uniform sampler2D randomField;
    mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
    float sat(float x) { return clamp(x, 0., 1.); }
    float sq(float x) { return x * x; }
    float noise(vec2 p) {
      vec2 f = fract(p);
      return textureLod(randomField, (floor(p) + f*f*(3.-2.*f) + .5) / 256., 0.).r;
    }
    float fbm(vec2 p) {
      float f = 0., a = .5;
      for (int i = 0; i < 7; i++) {
        f += a * noise(p);
        p = mat2(1.63, 1.21, -1.21, 1.63) * p + 10.;
        a *= .52;
      }
      return f;
    }
    // Interleaved gradient noise breaks up banding in deep shadows.
    float grain(vec2 p) {
      return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
    }
  `;

  // Bake the filamentary dust and distant stars once, then move them as a far layer.
  const background = `
    vec3 stars(vec2 p, float threshold) {
      vec4 rnd = textureLod(randomField, (floor(p) + .5) / 256., 0.);
      vec2 q = fract(p) - (.15 + rnd.xy * .7);
      float r2 = dot(q,q);
      float flux = smoothstep(threshold, 1., rnd.z);
      float light = exp(-r2 * 920.) + .11*exp(-r2 * 85.);
      return mix(vec3(.64,.69,1.), vec3(1.,.89,.77), rnd.w) * light * flux;
    }

    void main() {
      vec2 p = (uv - .5) * vec2(2., 1.);
      vec2 f = rot(-.47) * p;
      vec2 flow = vec2(fbm(f*4.+75.), fbm(f*5.)) - .5;
      vec2 w = f * vec2(4., 7.) + flow * 1.8;
      float dust = fbm(w);
      float ridge = fbm(w*2.7 + 4.*dust);
      float lanes = fbm(w*6. - 3.7*ridge + vec2(74.));
      float vapor = fbm(w*17. + lanes*2.);
      float band = exp(-sq((f.y + .075 + .24*flow.y) * 5.));
      float haze = pow(sat(dust*.65 + ridge*.55 + lanes*.35 - .28), 2.);
      float clouds = band * haze * (.4 + vapor) * 1.65;
      vec3 color = vec3(.014,.019,.045) + vec3(.022,.023,.06)*dust;
      color += mix(vec3(.115,.12,.43), vec3(.46,.13,.47), smoothstep(.27,.73,ridge)) * clouds;
      color += vec3(.55,.35,.48) * pow(clouds, 2.) * lanes;
      color *= .78 + .34*vapor;
      float glitter = pow(textureLod(randomField, p*4.9, 0.).g, 9.);
      color += vec3(.78,.76,1.) * glitter * (.08 + .23*band);
      color += stars(p*77., .53) * .85 + stars(p*125.+2., .45)*.55;
      color += stars(p*40.-9., .87) * .95;
      pixel = vec4(color + grain(gl_FragCoord.xy)/255., 1.);
    }`;

  const scene = `
    uniform sampler2D sky;
    uniform vec2 size, center, look;
    uniform float time, radius, expanded, mobile, transit;
    uniform int world;
    vec3 ice, tint;
    vec3 starlight(vec2 p, float seed) {
      vec4 h = textureLod(randomField, (floor(p) + .5) / 256., 0.);
      vec2 q = fract(p) - (.14 + .72*h.xy);
      float pulse = .65 + .35*sin(time*(1.+h.x*1.1) + 71.*h.y + seed);
      float core = exp(-dot(q,q)*2900.);
      float glow = .18*exp(-dot(q,q)*120.);
      vec2 crossRay = exp(-abs(q)*370.) * exp(-abs(q.yx)*28.);
      return mix(vec3(.64,.69,1.),vec3(1.,.85,.7),h.w) * smoothstep(.87,1.,h.z)
        * pulse * (core*2.2 + glow + .75*(crossRay.x+crossRay.y));
    }

    vec3 cosmos() {
      vec2 q = (uv-.5)*size/max(size.x*.54, size.y*1.08);
      q += vec2(.014*sin(time*.044), .011*cos(time*.06)) - look*.008;
      vec2 coord = q*vec2(.5,1.)*(1.-.065*transit)+.5;
      vec3 skyColor = texture(sky,coord).rgb;
      if (world == 1) skyColor = skyColor.brg * vec3(1.,.84,.85);
      if (world == 2) skyColor = skyColor.gbr * vec3(.79,.8,1.4);
      vec2 field = q*(1.-.26*transit) - look*.008 + vec2(time*.001, 0.);
      return .55*skyColor + .5*starlight(field*14.,0.);
    }

    // Diffuse and edge light behind the two network topologies.
    vec3 core(vec3 color, vec2 p) {
      float d = length(p);
      vec2 key = normalize(vec2(-.82,.57));
      float side = max(0.,dot(p/max(d,.0001),key));
      float edge = exp(-abs(d-1.)*6.);
      vec3 base = color*(.09+.91*smoothstep(.95,1.03,d));
      base += tint*(.068 + .26*edge)*exp(-max(0.,d-1.));
      base += tint*side*exp(-abs(d-1.)*3.)*.36;
      base += ice*pow(edge,4.)*side*.19;
      vec2 flare = p-key;
      float bloom = exp(-length(flare)*5.)*.41 + .55*exp(-length(flare)*15.);
      float ray = exp(-abs(flare.y)*270. - abs(flare.x)*3.3);
      return base + mix(tint,ice,.65)*(bloom+.35*ray);
    }

    void main() {
      vec2 p = (uv*size-center)/radius;
      ice = vec3(.89,.88,1.);
      tint = vec3(.35,.15,.93);
      vec3 color = cosmos();
      if (world == 0) color = core(color,p);
      if (world == 1) color = color*.6 + vec3(.21,.045,.02)*exp(-sq(length(p)-.8)*5.);
      if (world == 2) {
        tint = vec3(.03,.41,.83);
        ice = vec3(.69,1.,1.);
        color = core(color, (p+vec2(.71,.44))/.61);
        color = core(color, (p-vec2(.71,.44))/.61);
      }
      float fade = mix(smoothstep(.3,.55,uv.x), smoothstep(.41,.65,1.-uv.y), mobile);
      color *= mix(.48+.52*fade,1.,expanded);
      color *= 1.-.76*transit;
      color *= .67 + .33*smoothstep(.0,.17,uv.y);
      color += grain(gl_FragCoord.xy) * .013;
      pixel = vec4(color,1.);
    }`;

  // The same mesh data feeds the line and point passes. Each vertex stores a
  // position, brightness, and distance along a route. The event clock is also
  // used by the HTML description, so the two stay in step when paused.
  const networkVertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 data;
    uniform vec2 size, center;
    uniform float radius, turn, tilt, roll, time, expanded, mobile, transit, eventTime, scale;
    uniform int world;
    uniform bool points;
    out vec3 energy;
    out float pointSize;
    mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main() {
      vec3 p = position;
      float id = data.x, power = data.y, t = data.z;
      vec3 blue = vec3(.28,.11,1.), warm = vec3(.87,.64,1.);
      if (world == 1) { blue = vec3(1.,.15,.036); warm = vec3(1.,.74,.34); }
      if (world == 2) { blue = vec3(.016,.44,1.); warm = vec3(.43,.98,1.); }
      vec3 color = mix(blue,warm,pow(.5+.5*sin(power*31.+t*9.),2.));
      float intensity = power;
      float diameter = 1.5 + 2.8*power;
      if (id < 2.) {
        // A rotating network, with light traveling along raised connections.
        p.xz = rot(turn)*p.xz;
        p.yz = rot(tilt)*p.yz;
        p.xy = rot(roll)*p.xy;
        float z = p.z / max(.001,length(p));
        float rim = pow(1.-abs(z),3.);
        float day = max(0.,dot(p,vec3(-.72,.6,.2)));
        float light = smoothstep(-.2,.3,z)*(.53+.7*day) + .43*rim + .06;
        float pulse = pow(.5+.5*cos(t*6.28+time*1.2+power*24.),8.);
        intensity *= light * (.88 + .72*pulse);
        if (id == 1.) {
          intensity *= .54 + 4.*pulse;
          diameter = 1.+3.*pulse;
        }
        if (world == 2) p = .61*p + vec3(vec2(.71,.44)*sign(id+.5),0.);
      } else if (world == 0) {
        // Stoplight holds the outgoing POST half-way across the bundle.
        float progress = .5*smoothstep(0.,.29,eventTime) + .5*smoothstep(.63,.94,eventTime);
        float dist = t-progress;
        float signal = exp(-abs(dist)*23.);
        p.yz = rot(turn*.75 + t*3. + .8*tilt)*p.yz;
        p.xy = rot(roll)*p.xy;
        intensity *= (1.32+signal*2.5)*smoothstep(0.,.18,t)*smoothstep(0.,.18,1.-t);
        color = mix(color,vec3(1.,.92,1.),signal);
        if (id == 3.) {
          p = vec3((progress-.5)*3.8,0.,0.);
          p.xy = rot(roll)*p.xy;
          diameter = 84.;
          intensity = 2.5;
          color = eventTime < .63 ? vec3(1.,.48,.21) : vec3(.33,1.,.72);
        }
      } else if (world == 1) {
        // Three loops follow the 503, 503, 200 retry sequence.
        float attempt = id-2.;
        float clock = eventTime*3.;
        float isCurrent = 1.-step(.5,abs(floor(clock)-attempt));
        float progress = smoothstep(.02,.84,fract(clock));
        float tail = fract(progress-t+1.);
        float signal = isCurrent*exp(-tail*10.);
        p.yz = rot(.23*sin(turn*1.6)+tilt-.42)*p.yz;
        p.xy = rot(roll + turn*.42)*p.xy;
        intensity *= (1.1+1.38*isCurrent+signal*3.)*(.87+.28*p.z);
        color = mix(color,attempt==2. ? vec3(.46,1.,.66) : vec3(1.,.84,.55),signal);
        diameter = 1.+signal*3.;
      } else {
        // Four queued tasks. Two stay on A while B takes the other two.
        float progress = smoothstep(.37,.73,eventTime);
        float lane = id-3.;
        float tt = id < 3. ? t : (lane < 2. ? .19 : mix(.19,.81,progress));
        float wave = (lane-1.5)*.117;
        float v = id < 3. ? p.y : wave;
        p = vec3((tt-.5)*2.02,v*(.8+1.4*sin(tt*3.14159))+.09*sin(tt*6.28+time),p.z);
        p.yz = rot(tilt-.15)*p.yz;
        p.xy = rot(.555+roll*.1)*p.xy;
        if (id < 3.) {
          intensity *= .94+.25*sin(8.*t+time);
        } else {
          diameter = clamp(.17*radius/scale,23.,48.);
          intensity = 2.7;
          color = lane < 2. ? warm : vec3(.67,.48,1.);
        }
      }
      vec2 uv = (center+radius*p.xy)/size;
      float mask = mix(smoothstep(.38,.56,uv.x),smoothstep(.42,.64,1.-uv.y),mobile);
      intensity *= mix(.045+.955*mask,1.,expanded)*(1.-transit);
      gl_Position = vec4(uv*2.-1.,0.,1.);
      pointSize = clamp(diameter*scale,1.,165.);
      gl_PointSize = pointSize;
      energy = color*intensity*(points ? 1. : scale);
    }`;

  const networkFragment = `#version 300 es
    precision highp float;
    uniform bool points;
    in vec3 energy;
    in float pointSize;
    out vec4 pixel;
    void main() {
      vec3 light = energy;
      if (points) {
        vec2 delta = gl_PointCoord-.5;
        float r = dot(delta,delta);
        float glow = pointSize > 14. ? .58*exp(-r*22.) + 2.*exp(-r*375.) : exp(-r*11.);
        light *= glow;
      }
      pixel = vec4(light,1.);
    }`;

  // Subdivide an octahedron on the unit sphere. Shared vertices keep the
  // connections attached when the service nodes are displaced.
  function mesh(sceneIndex) {
    const lines = [], dots = [];
    let seed = 907;
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    const signed = () => random()*2-1;
    const unit = p => { const length = Math.hypot(...p); return p.map(x => x/length); };
    const mix = (a,b,t) => a.map((x,i) => x+(b[i]-x)*t);
    function path(steps, id, power, position, spark = 0) {
      let last;
      for (let i=0; i<=steps; i++) {
        const t = i/steps;
        const data = [...position(t), id, power, t];
        if (last) lines.push(...last,...data);
        if (spark) dots.push(...data.slice(0,4),spark,t);
        last = data;
      }
    }

    function network(side) {
      const nodes = [[0,1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,-1,0]];
      const middle = new Map(), edges = new Set();
      const key = (i,j) => Math.min(i,j)*10000+Math.max(i,j);
      function bisect(i,j) {
        const k = key(i,j);
        if (!middle.has(k)) middle.set(k, nodes.push(unit(mix(nodes[i],nodes[j],.5)))-1);
        return middle.get(k);
      }
      function triangle(a,b,c,level) {
        if (!level) {
          edges.add(key(a,b)).add(key(b,c)).add(key(c,a));
          return;
        }
        const u=bisect(a,b), v=bisect(b,c), w=bisect(c,a);
        triangle(a,u,w,level-1);
        triangle(b,u,v,level-1);
        triangle(c,v,w,level-1);
        triangle(u,v,w,level-1);
      }
      for (let i=1;i<=4;i++) {
        triangle(0,i,i%4+1,4);
        triangle(5,i,i%4+1,4);
      }
      nodes.forEach((v,i) => {
        const node = v.map(x => x+signed()*.032);
        nodes[i] = node;
        dots.push(...node,side,.37+1.6*random()**3,random());
      });
      for (const edge of edges) {
        const a = nodes[Math.floor(edge/10000)], b = nodes[edge%10000];
        const strength = .065+.35*random()**2;
        lines.push(...a,side,strength,0,...b,side,strength,1);
      }
      // A dense inner layer and a sparser set of links over the surface.
      for (let i=0;i<7400;i++) {
        const z = signed(), angle = random()*Math.PI*2;
        const r = Math.sqrt(1-z*z), depth = .97-.32*random()**3;
        dots.push(r*Math.cos(angle)*depth,r*Math.sin(angle)*depth,z*depth,side,random()*.62,random());
      }
      for (let i=0;i<94;i++) {
        const a = nodes[Math.floor(random()*nodes.length)];
        const b = nodes[Math.floor(random()*nodes.length)];
        const reach = .04+.32*random();
        if (Math.hypot(...mix(a,b,.5)) < .42) continue;
        path(48,side ? side : 1,.09+.21*random(),t =>
          unit(mix(a,b,t)).map(x => x*(1+reach*Math.sin(t*Math.PI))),i%8 ? 0 : .16);
      }
    }

    if (sceneIndex === 0) {
      network(0);
      for (let i=0;i<67;i++) {
        const phase = random()*6.28, width = .06+random()**2*.37;
        path(164,2,.055+.38*random()**3,t => {
          const s = 7*t + phase;
          const radius = width*(.09+Math.abs(Math.sin(t*6.28)));
          return [(t-.5)*3.8,Math.cos(s)*radius,Math.sin(s)*radius];
        }, i%9 ? 0 : .19);
      }
      dots.push(0,0,0,3,1,0);
    } else if (sceneIndex === 1) {
      for (let lane=0;lane<3;lane++) {
        for (let i=0;i<53;i++) {
          const wave = signed()*.133, offset = signed()*.085;
          path(240,2+lane,.036+random()**5*.21,t => {
            const a = t*Math.PI*2, r = .93+offset+wave*Math.sin(a*3.);
            const b = lane*Math.PI/3;
            const x = r*Math.cos(a), y = r*.5*Math.sin(a) + wave*.5*Math.cos(a*3.);
            return [x*Math.cos(b)-y*Math.sin(b),y*Math.cos(b)+x*Math.sin(b),r*.86*Math.sin(a)];
          }, i%6 ? 0 : .29);
        }
      }
    } else {
      network(-1);
      network(0);
      for (let i=0;i<54;i++) {
        const offset = signed()*.16, z = signed()*.2;
        path(112,2,.06+random()*.29,() => [0,offset,z]);
      }
      for (let i=0;i<4;i++) dots.push(0,0,0,3+i,1,0);
    }
    function upload(data, mode) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      for (let attr=0;attr<2;attr++) {
        gl.enableVertexAttribArray(attr);
        gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,attr*12);
      }
      gl.bindVertexArray(null);
      return { vao, mode, count:data.length/6 };
    }
    return [upload(lines,gl.LINES),upload(dots,gl.POINTS)];
  }

  function shader(kind, source) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  }

  function program(source, vs = vertex, prefix = common) {
    const p = gl.createProgram();
    const vert = shader(gl.VERTEX_SHADER, vs);
    const frag = shader(gl.FRAGMENT_SHADER, prefix + source);
    gl.attachShader(p, vert);
    gl.attachShader(p, frag);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error([gl.getShaderInfoLog(vert), gl.getShaderInfoLog(frag), gl.getProgramInfoLog(p)].join('\n'));
    }
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    gl.useProgram(p);
    return p;
  }

  function texture(unit, w, h, data, wrap) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }

  let passes, meshes;
  function init() {
    let seed = 12731;
    const random = Uint8Array.from({ length: 256*256*4 }, () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return seed >>> 24;
    });
    texture(0, 256, 256, random, gl.REPEAT);
    const dust = texture(1, 2560, 1280, null, gl.CLAMP_TO_EDGE);
    const backgroundPass = program(background);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dust, 0);
    gl.viewport(0, 0, 2560, 1280);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
    gl.deleteProgram(backgroundPass);
    const main = program(scene);
    gl.uniform1i(gl.getUniformLocation(main,'sky'), 1);
    const network = program(networkFragment,networkVertex,'');
    passes = [main,network].map(p => {
      const locations = {};
      for (let i=0; i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); i++) {
        const { name } = gl.getActiveUniform(p,i);
        locations[name] = gl.getUniformLocation(p,name);
      }
      return { p, locations };
    });
    meshes = [];
  }

  // Keep the HTML introduction as the first slide and the no-WebGL fallback.
  const copy = hero.querySelector('.copy');
  const category = copy.querySelector('.category');
  const headline = copy.querySelector('.headline');
  const summary = copy.querySelector('.summary');
  const action = copy.querySelector('.cta');
  const actionText = action.querySelector('span');
  const worlds = [
    { name: 'Stoplight', feature: 'Request interception', href: '#stoplight',
      intro: {
        category: category.textContent, heading: headline.textContent, summary: summary.textContent,
        action: actionText.textContent, url: action.getAttribute('href')
      },
      stages: [[.29,'Browser sends POST /api/notes'],[.63,'Stoplight holds the request for editing'],[1,'Edited request continues to the API']],
      accent: '#c4afff', angle: .39, tilt: .255, radius: 1 },
    { name: 'SleepAPI', feature: 'HTTP retries', href: '#sleepapi',
      intro: {
        category: 'HTTP client testing',
        summary: 'Make an API return two 503s, then a 200. See how your HTTP client handles retries.',
        action: 'View retry example',
        url: 'https://github.com/givtaj/sleepapi#also-included-generic-retry-sequences-and-delays'
      },
      stages: [[1/3,'First attempt · 503 Service Unavailable'],[2/3,'First retry · 503 Service Unavailable'],[1,'Second retry · 200 OK']],
      accent: '#ffb083', angle: -.24, tilt: .48, radius: 1.16 },
    { name: 'SeeRunTime', feature: 'Tokio work stealing', href: '#seeruntime',
      intro: {
        category: 'Interactive runtime lessons',
        summary: 'Step through Rust’s Tokio runtime as an idle worker takes two tasks from a busy worker’s queue.',
        action: 'Explore the lesson',
        url: document.querySelector('#seeruntime .lesson-link').href
      },
      stages: [[.37,'Worker A has four queued tasks'],[.73,'Worker B takes two tasks from A'],[1,'Each worker now has two queued tasks']],
      accent: '#83e7fb', angle: -.32, tilt: .42, radius: .92 }
  ];
  const narrow = matchMedia('(max-width: 740px), (max-aspect-ratio: 4/5)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('#motion');
  const expand = document.querySelector('#expand');
  const controls = document.querySelector('.worlds');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  let current = 0, pending = 0, phase = 1, direction = 1;
  let paused = reduced.matches, visible = true, request = 0, previous = 0, time = 0;
  let x = 0, y = 0, mx = 0, my = 0, yaw = 0, pitch = 0, spin = 0, drag = null;
  let expanded = false, focus = 0, eventTime = .35;
  const message = document.querySelector('.event');
  const project = document.querySelector('.project-link');

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2700000/(w*h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    invalidate();
  }

  function label() {
    const world = worlds[current];
    hero.style.setProperty('--accent', world.accent);
    controls.querySelector('.count').textContent = String(current+1).padStart(2,'0');
    category.textContent = world.intro.category;
    headline.textContent = world.intro.heading ?? world.name;
    summary.textContent = world.intro.summary;
    actionText.textContent = world.intro.action;
    action.href = world.intro.url;
    project.href = world.href;
    project.querySelector('.world').textContent = world.name;
    project.querySelector('.feature').textContent = world.feature;
  }

  function paint() {
    const w = canvas.width, h = canvas.height, mobile = narrow.matches;
    const world = worlds[current];
    const zoom = focus*focus*(3-2*focus);
    const travel = phase < .5 ? -phase*2 : (1-phase)*2;
    const flight = travel * Math.abs(travel) * direction;
    const initial = mobile ? Math.min(w*.326, h*.168) : Math.min(w*.18, h*.307);
    const full = mobile ? Math.min(w*.366, h*.274) : Math.min(w*.245,h*.315);
    const radius = (initial + (full-initial)*zoom)*world.radius;
    const cx = w*(.5 + (mobile ? .01 : .233)*(1-zoom)) + radius*(flight*5.8 + x*.035);
    const cy = h*(.51 - (mobile ? .215 : .005)*(1-zoom)) + radius*(y*.04 + .021*Math.sin(time*.49));
    const stage = world.stages.find(([end]) => eventTime < end)[1];
    if (message.textContent !== stage) message.textContent = stage;

    const values = {
      radius: radius*(1-.38*Math.abs(flight)), time, expanded:zoom, mobile:Number(mobile),
      transit: Math.abs(flight), eventTime, scale:w/canvas.clientWidth,
      turn: time*.115 + yaw,
      tilt: clamp(world.tilt + .085*Math.sin(time*.31) + y*.08 + pitch, .06, .82),
      roll: world.angle + .04*Math.sin(time*.24) + x*.05 + .19*Math.sin(yaw) + flight*.32
    };
    for (const { p, locations:u } of passes) {
      gl.useProgram(p);
      gl.uniform2f(u.size,w,h);
      gl.uniform2f(u.center,cx,cy);
      if (u.look) gl.uniform2f(u.look,x,y);
      gl.uniform1i(u.world,current);
      for (const key in values) if (u[key]) gl.uniform1f(u[key],values[key]);
      if (!u.points) {
        gl.drawArrays(gl.TRIANGLES,0,3);
      } else {
        meshes[current] ??= mesh(current);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE,gl.ONE);
        for (const draw of meshes[current]) {
          gl.bindVertexArray(draw.vao);
          gl.uniform1i(u.points,Number(draw.mode===gl.POINTS));
          gl.drawArrays(draw.mode,0,draw.count);
        }
        gl.bindVertexArray(null);
        gl.disable(gl.BLEND);
      }
    }
  }

  function invalidate() {
    if (passes && !request && visible && !document.hidden && !gl.isContextLost()) request = requestAnimationFrame(frame);
  }

  function frame(now) {
    request = 0;
    const dt = Math.min((now-previous)/1000,.065);
    previous = now;
    if (!paused) {
      time += dt;
      eventTime = (eventTime + dt/9) % 1;
      const ease = 1-Math.exp(-dt*3.6);
      x += (mx-x)*ease;
      y += (my-y)*ease;
      if (!drag) {
        yaw += spin*dt;
        spin *= Math.exp(-dt*3.6);
      }
    }
    focus = paused ? Number(expanded) : clamp(focus + dt*(expanded ? 1.15 : -1.15),0,1);
    if (phase < 1) {
      phase = paused ? 1 : Math.min(1,phase+dt/1.1);
      // Use the scene clock so rapid clicks and paused transitions stay in sync.
      copy.style.opacity = Math.min(1, Math.abs(phase - .5) * 4);
      if (phase >= .5 && pending !== current) {
        current = pending;
        eventTime = .03;
        yaw = pitch = spin = 0;
        label();
      }
    }
    paint();
    if (!paused) invalidate();
  }

  function switchScene(step) {
    pending = (pending+step+worlds.length) % worlds.length;
    direction = step;
    phase = 0;
    invalidate();
  }

  function setPaused(state) {
    paused = state;
    motion.classList.toggle('paused',paused);
    motion.title = paused ? 'Play animation' : 'Pause animation';
    motion.setAttribute('aria-label',motion.title);
    invalidate();
  }

  function setExpanded(state) {
    expanded = state;
    hero.classList.toggle('expanded',state);
    expand.title = state ? 'Exit scene view' : 'Expand scene';
    expand.setAttribute('aria-label',expand.title);
    if (state) hero.scrollIntoView({ block: 'center', behavior: 'instant' });
    invalidate();
  }

  expand.addEventListener('click', () => setExpanded(!expanded));
  document.addEventListener('keydown', e => {
    if (!expanded || e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case 'Escape': setExpanded(false); return;
      case 'ArrowLeft': yaw -= .12; break;
      case 'ArrowRight': yaw += .12; break;
      case 'ArrowUp': pitch = Math.max(-.16, pitch-.024); break;
      case 'ArrowDown': pitch = Math.min(.33, pitch+.024); break;
      default: return;
    }
    e.preventDefault();
    invalidate();
  });

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    spin = 0;
    drag = e;
  });
  hero.addEventListener('pointermove', e => {
    if (drag && drag.pointerId === e.pointerId) {
      const dx = (e.clientX-drag.clientX)*.009;
      spin = clamp(1000*dx/Math.max(8,e.timeStamp-drag.timeStamp),-5,5);
      yaw += dx;
      pitch = clamp(pitch + (e.clientY-drag.clientY)*.003,-.16,.33);
      drag = e;
      invalidate();
    } else if (e.pointerType === 'mouse') {
      mx = 2*e.clientX/canvas.clientWidth - 1;
      my = 1-2*(e.clientY-hero.getBoundingClientRect().top)/canvas.clientHeight;
    }
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  hero.addEventListener('pointerleave', () => { mx = my = 0; });
  document.querySelector('#next').addEventListener('click', () => switchScene(1));
  document.querySelector('#prev').addEventListener('click', () => switchScene(-1));
  motion.addEventListener('click', () => setPaused(!paused));
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  document.addEventListener('visibilitychange',invalidate);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && expanded) setExpanded(false);
    invalidate();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);

  function start() {
    init();
    resize();
    label();
    setPaused(paused);
    hero.classList.add('live');
    project.hidden = controls.hidden = false;
  }
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    setExpanded(false);
    hero.classList.remove('live');
    project.hidden = controls.hidden = true;
  });
  canvas.addEventListener('webglcontextrestored',start);
  start();
})();
