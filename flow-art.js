// Project coordinates are in scene radii. The label anchors and the render mesh
// share the same node positions, including the two possible read outcomes.
const flowArt = (() => {
  const { PI, sin, cos } = Math;
  const tau = 2 * PI;
  const save = [-.07, -.84, .16], lostReply = [.04, -.25, -.18];
  const branches = [
    [save, lostReply, [-.56, .26, .12], [-.65, .82, -.12]],
    [save, lostReply, [.55, .24, -.1], [.68, .76, .2]]
  ];
  const polar = (a, r, z) => [sin(a) * r, cos(a) * r, z];
  const hubs = [0, 1, 2].map(i => polar(i * tau / 3, .56, .17));

  function anchors(sceneIndex, control, turn, tilt, roll) {
    // Same tumble and perspective as the vertex shader. Keep the two branches
    // distinct even when the viewer turns the diagram sideways.
    const yaw = .54 * sin(turn), pitch = tilt - .11;
    const positions = sceneIndex === 3 ? branches[control] : hubs;
    return positions.map(([x, y, z]) => {
      const u = cos(yaw) * x - sin(yaw) * z;
      const d = sin(yaw) * x + cos(yaw) * z;
      const v = cos(pitch) * y - sin(pitch) * d;
      const w = 1 - .16 * (sin(pitch) * y + cos(pitch) * d);
      return [(cos(roll) * u - sin(roll) * v) / w, (sin(roll) * u + cos(roll) * v) / w];
    });
  }

  function build(sceneIndex, { lines, dots, path, random, signed, mix }) {
    // Attribute id packs the material in the tens digit and the branch in
    // the units digit. Branch 9 is shared. The last attribute is event time.
    const shared = 9;
    const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
    function strand(id, strength, steps, curve, from, to) {
      let prev;
      for (let i=0; i<=steps; i++) {
        const u = i/steps;
        const v = [...curve(u), id, strength, from + (to-from)*u];
        if (prev) lines.push(...prev, ...v);
        prev = v;
      }
    }

    // Woven routes. A cable fans out mid-span and gathers at either node.
    function cable(a, b, branch, from, to, width, bend, count) {
      const angle = Math.atan2(b[1]-a[1], b[0]-a[0]);
      for (let i=0; i<count; i++) {
        const phase = tau*random(), spread = width*(.18+random()**1.5);
        const twist = 2.8 + signed()*1.25;
        const curve = u => {
          const wave = sin(PI*u), r = spread*wave;
          const v = bend*wave + r*cos(phase+u*twist);
          const z = r*sin(phase+u*twist);
          return add(mix(a,b,u), [-sin(angle)*v, cos(angle)*v, z]);
        };
        strand(branch, .044+.18*random()**3, 32, curve, from, to);
        for (let k=0; k<6; k++) {
          const u = random();
          dots.push(...curve(u), 30+branch, .12+random()**3, from+(to-from)*u);
        }
      }
    }

    function node(p, branch, at, size) {
      dots.push(...p, 10+branch, size, at);
      // Faint interrupted rings and a tight nucleus of sparks.
      for (let i=0; i<5; i++) {
        const r = size*(.085+.015*i), offset = i*1.7;
        strand(20+branch, i===0 ? .83 : .32, 54, u => {
          const a = u*tau*(i===0 ? 1 : .79)+offset;
          return add(p, [r*cos(a), r*sin(a), r*sin(a+offset)*.37]);
        }, at, at);
      }
      for (let i=0; i<110; i++) {
        const r = size*(.05+random()**3*.17);
        dots.push(...add(p, polar(tau*random(),r,r*signed())),30+branch,random(),at);
      }
    }

    if (sceneIndex === 3) {
      // Both paths start with a save and a lost reply. After retrying,
      // the independent read either matches or lacks the original note.
      node(save, shared, 0, .85);
      node(lostReply, shared, 1/3, 1.1);
      cable(save, lostReply, shared, 0, 1/3, .13, -.085, 52);
      branches.forEach(([, , retry, verify], branch) => {
        const s = branch === 0 ? -1 : 1;
        cable(lostReply, retry, branch, 1/3, 2/3, .125, s*.104, 40);
        cable(retry, verify, branch, 2/3, 1, .108, -s*.098, 39);
        node(retry, branch, 2/3, .85);
        node(verify, branch, 1, 1.15);

        // Sparse branching filaments behind the primary route fan into a
        // three-dimensional canopy. Each tuft belongs to its parent branch.
        for (let j=0; j<18; j++) {
          const u = (j+random())/18;
          const tip = [s*(.12+u*.99), 1.04-.86*u*u+signed()*.1, .48*signed()];
          const start = j%3 ? retry : lostReply;
          const fork = add(mix(start,tip,.6), [.11*signed(),.1*signed(),.2*signed()]);
          const stage = j%3 ? 2/3 : 1/3;
          cable(start, fork, branch, stage, .8, .048, s*.07, 6);
          for (let i=0; i<5; i++) {
            const end = add(tip, [.08*signed(),.08*signed(),.14*signed()]);
            const bend = .086*signed();
            strand(20+branch, .26*random(), 18, f =>
              add(mix(fork,end,f), [bend*sin(PI*f),0,bend*sin(tau*f)]), .8, 1);
            dots.push(...end, 30+branch, .72+random()*.72, 1);
          }
        }
      });
      // A low horizontal pool of light anchors the first recorded action.
      for (let i=0;i<27;i++) {
        const r = .11+i*.021;
        path(90,49,.06+.2*random(),t =>
          add(save,[r*cos(t*tau), r*.13*sin(t*tau)-r*.14, r*sin(t*tau)]));
      }
    } else {
      // A single wave travels out from the kernel for each call.
      const kernel = [0,0,-.16];
      node(kernel, shared, 0, 1.18);
      hubs.forEach((hub, branch) => {
        const a = branch*tau/3;
        node(hub, branch, .34, .96);
        cable(kernel, hub, branch, 0, .34, .095, .05, 32);
        for (let i=0; i<3; i++) {
          const direction = a+(i-1)*.52;
          const terminal = polar(direction,.99, -.14);
          cable(hub,terminal,branch,.34,.9,.06,(1-i)*.077,20);
          node(terminal,branch,.9,.65);
        }
        // Raised concentric tracks, finely graduated on the outer edge.
        for (let k=0;k<34;k++) {
          const r = k<9 ? .68+.013*k : 1.058+.004*k;
          const z = k<9 ? -.15 : .029*(k-21);
          const length = .61+random()*.35;
          path(80,40+branch,.055+.22*random(),t => polar(a+(2*t-1)*length,r,z));
        }
        for (let k=-48;k<=48;k++) {
          const theta = a+k*.0205, major = k%8===0;
          const r = major ? 1.214 : 1.165;
          lines.push(...polar(theta,1.14,.28),40+branch,.44,0,
                     ...polar(theta,r,.28),40+branch,major ? 1 : .29,1);
          if (major) dots.push(...polar(theta,r,.28),30+branch,.72,.5);
        }
        // Fine traces in the lower plane, fanning out to the perimeter.
        for (let i=0;i<72;i++) {
          const theta = a+signed()*.97, r = .31+.68*random();
          const seed = random();
          const trace = t => polar(theta+.42*(1-t)**2, .14+t*r, -.39+.18*sin(t*PI+seed));
          path(26,40+branch,.06+.18*seed,trace);
          dots.push(...trace(1),30+branch,.3+random()*.68,seed);
        }
      });
    }
  }

  const vertex = `
    float kind = floor(id / 10.);
    float branch = mod(id,10.);
    bool sharedNode = branch == 9.;
    bool selectedPath = sharedNode || abs(branch-control)<.5;
    float currentTime = world == 3 ? clamp((eventTime-.125)*4./3.,0.,1.) : eventTime;
    float delta = currentTime-t;
    float front = exp(-abs(delta)*29.);
    float lit = smoothstep(-.02,.08,delta);
    float shimmer = .5+.5*cos(time*2.7 + power*83. + t*31.);
    float visibility = selectedPath ? 1. : .49;
    if (!selectedPath) color = mix(color, blue, .37);
    p.xz = rot(.54*sin(turn))*p.xz;
    p.yz = rot(tilt-.11)*p.yz;
    p.xy = rot(roll)*p.xy;
    p.xy /= 1.-.16*p.z;
    if (kind == 0.) {
      intensity *= 1.76+.55*lit+3.1*front;
    } else if (kind == 1.) {
      float beat = .5+.5*sin(time*3.1+t*12.);
      diameter = clamp(.29*radius/scale,38.,89.)*power*(1.+beat*.08+front*.43);
      intensity = 1.47+.36*beat+1.15*front;
      color = mix(color, warm, .36);
    } else if (kind == 2.) {
      intensity *= .87+.27*shimmer+front;
    } else if (kind == 3.) {
      diameter = 1.32+power*1.7+.8*front;
      intensity *= .68+shimmer*.87+.55*front;
    } else {
      intensity *= 1.28+.57*shimmer;
    }
    intensity *= visibility*(.93+.37*p.z);
    if (world == 3 && control > .5 && branch == 1.) {
      color = mix(color, vec3(1.,.57,.09), smoothstep(.63,.9,t)*.94);
    }
    if (selectedPath && kind < 4.) color = mix(color,vec3(.86,1.,1.),front*.27);
  `;
  return { build, vertex, anchors };
})();
