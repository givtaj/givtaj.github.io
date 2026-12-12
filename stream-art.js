// Static buffers for the request inspector and load generator. Their motion,
// including the number of active lanes, stays on the GPU.
const streamArt = {
  build(sceneIndex, { dots, path, random, signed }) {
    const tau = 2 * Math.PI;
    const ring = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];

    if (sceneIndex === 4) {
      // The inspection gate has two braided windings around a moving iris.
      for (const side of [-1, 1]) {
        for (let i = 0; i < 32; i++) {
          const phase = random()*tau, width = .016 + random()*.057;
          path(200, 0, .051 + .23*random()**3, t => {
            const a = tau*t, b = 5*a + phase;
            return ring(side*.107 + width*Math.cos(b), .84 + width*Math.sin(b), a);
          }, i%8 ? 0 : .29);
        }
        for (const r of [.49, .505, .7, .923, .993]) {
          path(160, 1, .41, t => ring(side*.12, r, tau*t));
        }
      }
      for (let i = 0; i < 144; i++) {
        const a = tau*i/144;
        const major = i%6 === 0;
        path(1, 1, major ? .98 : .41, t => ring(.12, .94 + t*(major ? .104 : .028), a));
        if (major) dots.push(...ring(.12, .94, a), 1, 1.24, i/144);
        path(30, 2, .07 + random()*.11,
          t => ring(.085*Math.sin(Math.PI*t), .71 - .46*t, a + t*t*.83));
      }
      for (let i = 0; i < 1700; i++) {
        dots.push(...ring(signed()*.145, .87 + signed()*.17, random()*tau), 1, .59*random(), random());
      }

      // Glass fibers narrow at the browser, inspection point, and API.
      for (let i = 0; i < 68; i++) {
        const phase = random()*tau, width = .04 + .28*random()**2;
        path(116, 3, .058 + .21*random()**3, t => {
          const r = .016 + width*Math.abs(Math.sin(tau*t));
          return ring(2.64*(t-.5), r, phase + t*8.3);
        }, i%7 ? 0 : .34);
      }
      for (const x of [-1.32, 1.32]) {
        for (const r of [.08, .125, .14]) path(60, 5, .76, t => ring(x, r, t*tau));
        dots.push(x, 0, 0, 5, 1.6, 0);
      }
      // A packet has a persistent bright core and a small editable shell.
      dots.push(0, 0, 0, 4, 2.8, 0);
      for (let i = 0; i < 6; i++) {
        path(60, 4, .58, t => ring(.078*Math.sin(t*tau*2), .125, t*tau + i*tau/6));
      }
    } else {
      // Each lane stores three fibers and 32 light samples. The shader deforms
      // the static routes and moving samples using exactly the same equation.
      for (let lane = 0; lane < 64; lane++) {
        const phase = random()*tau;
        for (let i = -1; i <= 1; i++) {
          path(92, lane, i === 0 ? .29 : .113, () => [0, phase, i]);
        }
        for (let i = 0; i < 32; i++) {
          dots.push(1, phase, 0, lane, .35 + .5*random(), i/32);
        }
      }

      // Four service sockets and the single emitter on the left. Keep their
      // centers in the same model coordinates as the fiber endpoints below.
      for (let port = 0; port <= 4; port++) {
        const source = port === 4;
        const x = source ? -1 : .94, y = source ? 0 : (port-1.5)*.56;
        const r = source ? .222 : .133;
        const hub = (a, depth, width) => {
          const [u,v,z] = ring(depth, width*r, a);
          return [x+u+.42*z, y+v, z];
        };
        for (let i = -4; i <= 4; i++) {
          path(72, 64+port, i%4 ? .19 : .63, t => hub(t*tau, i*r*.087, 1));
        }
        for (let i = 0; i < 24; i++) {
          path(1, 64+port, .25, t => hub(tau*i/24, (t-.5)*r*.7, 1));
          dots.push(...hub(tau*i/24, r*.35, 1), 64+port, .83, i/24);
        }
        dots.push(x, y, 0, 64+port, 2, 0);
      }
    }
  },

  vertex: `
    if (world == 4) {
      float u = .5*smoothstep(0.,.4,eventTime) + .5*smoothstep(.6,1.,eventTime);
      float held = smoothstep(.32,.4,eventTime)*(1.-smoothstep(.6,.65,eventTime));
      float released = step(.6,eventTime);
      vec3 scarlet = vec3(1.,.049,.095);
      vec3 mint = vec3(.12,1.,.54);
      vec3 packet = mix(mix(vec3(1.,.49,.21),vec3(1.,.9,.63),control*held),mint,released);
      float a = atan(p.z,p.y+.00001);
      if (id < 3.) {
        float scan = pow(.5+.5*cos(a-time*1.86),14.);
        p.yz = rot(turn*(id==1. ? -.63 : 1.4))*p.yz;
        if (id == 2.) {
          // Close the diaphragm around the packet during inspection.
          p.yz *= 1.+(.5-held)*.48*t;
          p.yz = rot((.5-held)*t)*p.yz;
        }
        color = mix(scarlet,vec3(1.,.55,.47),scan*.64+.12*abs(p.z));
        intensity *= (.77+1.55*scan+.34*held)*(.83+.42*p.z);
      } else if (id == 3.) {
        float pulse = exp(-abs(u-t)*19.);
        float rightSide = smoothstep(.48,.53,t);
        color = mix(mix(scarlet,vec3(1.,.32,.19),.38),mint,rightSide*released);
        p.yz = rot(turn*2.+time*.29+t*1.6)*p.yz;
        intensity *= (.95+3.4*pulse)*(1.-.73*rightSide*(1.-released));
        diameter = 1.2 + 2.5*pulse;
      } else if (id == 4.) {
        p.yz = rot(time*1.21)*p.yz;
        p.xz = rot(turn*.7)*p.xz;
        p *= 1.+.065*sin(time*4.)+.18*control*held;
        p.x += 2.64*(u-.5);
        color = packet;
        diameter = clamp(.31*radius/scale,39.,94.);
      } else {
        color = p.x < 0. ? vec3(1.,.46,.21) : mix(scarlet,mint,released);
        diameter = clamp(.15*radius/scale,22.,49.);
      }
      p.yz = rot(tilt)*p.yz;
      p.xz = rot(.61+.18*sin(turn)+.24*(tilt-.25))*p.xz;
      p.xy = rot(.36+roll)*p.xy;
    } else {
      vec3 amber = vec3(1.,.32,.019);
      vec3 gold = vec3(1.,.84,.39);
      if (id < 64.) {
        // Distribute the enabled lanes round-robin across all four sockets.
        float enabled = step(id+.5,control);
        float port = mod(id,4.)-1.5;
        float seed = position.y;
        float head = fract(seed+time*(.21+.047*mod(id,5.)));
        float progress = points ? fract(head-t) : t;
        float pulse = exp(-fract(head-progress+1.)*19.);
        float envelope = sin(3.14159265*progress);
        float angle = seed + 9.*progress + turn*1.8 + position.z*.26;
        float width = .093+.056*sin(seed*4.);
        float lift = .326*port + .143*sin(progress*6.283+port*1.6);
        p.x = mix(-1.,.94,progress);
        p.y = port*.56*smoothstep(0.,1.,progress) + envelope*(lift+width*cos(angle));
        p.z = envelope*(width*sin(angle)+.35*sin(progress*6.283+port*1.31));
        color = mix(amber,gold,.34+.53*pulse+.12*sin(seed));
        intensity *= (.79+.34*p.z)*mix(.13,.93+2.6*pulse,enabled);
        if (points) {
          intensity *= enabled;
          diameter = 1.5+3.75*pulse;
        }
      } else {
        float lit = step(id-63.5,control);
        if (id==68.) lit = 1.;
        float blink = .5+.5*cos(time*4.+id);
        color = mix(amber,gold,lit*(.64+.31*blink));
        intensity *= .38+lit*(.68+.37*blink);
        if (power > 1.) diameter = clamp(.23*radius/scale,30.,64.);
      }
      p.yz = rot(tilt-.25+.22*sin(turn))*p.yz;
      p.xz = rot(.29*sin(turn*1.24))*p.xz;
      p.xy = rot(roll)*p.xy;
    }
  `
};
