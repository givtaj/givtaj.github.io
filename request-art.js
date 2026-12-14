// Orthographic cutaway of a fictional notes service. The view and the HTML
// controls share a fixed projection so selecting a device works without WebGL.
function createRequestArt(T, model, catalog) {
  const projects = ['seeruntime','stoplight','sleepapi','rusta-pitest','ebpf-tracker','daedlo']
    .map(slug => catalog.find(p => p.slug===slug));
  const canvas = model.querySelector('canvas');
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene = new T.Scene();
  const width = 11.6, height = width/1.55, pi = Math.PI;
  const camera = new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.01,80);
  camera.position.set(0,16.3,20);
  camera.lookAt(0,.3,0);
  const world = new T.Group();
  scene.add(world);
  world.rotation.y = pi/4;
  world.position.x = 1.25;

  function light(color, strength, x,y,z) {
    const source = new T.DirectionalLight(color,strength);
    source.position.set(x,y,z);
    scene.add(source);
  }
  scene.add(new T.HemisphereLight(0xd6e5ff,0x5466e1,1.05));
  light(0xfffbfa,2.4,-5,9,5);
  light(0x87a5ff,3.8,5,4,-3);
  light(0x99ecff,1.2,-4,1,-2);

  const group = (parent,x=0,y=0,z=0) => {
    const g = new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  };
  const solid = color => new T.MeshStandardMaterial({color,roughness:.36,metalness:.27});
  const lit = color => new T.MeshBasicMaterial({color});
  const base = solid(0x1b2440), steel = solid(0x617296), dark = solid(0x0c1123);
  const rim = solid(0x9dabbd), ink = lit(0x080f22), white = lit(0xf4ffff);
  const devices = [];
  const palette = projects.map(p => new T.Color(p.accent));
  const parts = new Map();

  function mesh(parent,geometry,material,x,y,z) {
    const part = new T.Mesh(geometry,material);
    part.position.set(x,y,z);
    parent.add(part);
    return part;
  }
  // Reuse beveled housings, insulating strips and the smaller indicator shapes.
  function block(parent,material,w,h,d,x=0,y=0,z=0,r=0) {
    const key = [w,h,d,r].join('/');
    if (!parts.has(key)) {
      if (!r) parts.set(key,new T.BoxGeometry(w,h,d));
      else {
        const b = Math.min(.035,h*.22,r*.45);
        const a = w/2-b, c = d/2-b;
        const profile = new T.Shape();
        profile.moveTo(-a+r,-c);
        profile.lineTo(a-r,-c);
        profile.quadraticCurveTo(a,-c,a,-c+r);
        profile.lineTo(a,c-r);
        profile.quadraticCurveTo(a,c,a-r,c);
        profile.lineTo(-a+r,c);
        profile.quadraticCurveTo(-a,c,-a,c-r);
        profile.lineTo(-a,-c+r);
        profile.quadraticCurveTo(-a,-c,-a+r,-c);
        const geo = new T.ExtrudeGeometry(profile,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});
        geo.translate(0,0,b-h/2);
        geo.rotateX(-pi/2);
        parts.set(key,geo);
      }
    }
    return mesh(parent,parts.get(key),material,x,y,z);
  }
  function disk(parent,material,r,h,x,y,z) {
    return mesh(parent,new T.CylinderGeometry(r,r,h,56),material,x,y,z);
  }
  function radialTexture() {
    const surface = document.createElement('canvas');
    surface.width = surface.height = 128;
    const ctx = surface.getContext('2d');
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    [1,.75,.32,.115,.03,0].forEach((alpha,i) => gradient.addColorStop(i/5,'rgba(255,255,255,'+alpha+')'));
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,128,128);
    return new T.CanvasTexture(surface);
  }
  const feather = radialTexture();
  function halo(parent,color,size,opacity,x,y,z) {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      color,map:feather,blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false
    }));
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    return sprite;
  }
  function pool(parent,color,opacity,size) {
    const material = new T.MeshBasicMaterial({color,opacity,map:feather,transparent:true,depthWrite:false});
    const plane = mesh(parent,new T.PlaneGeometry(size,size),material,0,-.02,0);
    plane.rotation.x = -pi/2;
    return plane;
  }
  const board = group(world,-.88,0,-.88);
  const dots = [];
  for (let x=-26;x<=26;x++) for (let z=-26;z<=26;z++) {
    if (Math.hypot(x,z)<25) dots.push(x*.33,-.03,z*.33);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  board.add(new T.Points(geo,new T.PointsMaterial({color:0x97afff,transparent:true,opacity:.25,size:1.25})));
  const tracks = [];
  for (let i=-8; i<=8; i++) {
    const k = i*.99;
    tracks.push(k,-.04,-8,k,-.04,8, -8,-.04,k,8,-.04,k);
  }
  const grid = new T.BufferGeometry();
  grid.setAttribute('position',new T.Float32BufferAttribute(tracks,3));
  board.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0x7780cf,transparent:true,opacity:.11})));

  // Logical coordinates in the two diagonal directions of the circuit.
  const gridSize = 2.5*Math.SQRT2;
  const positions = [[0,0],[-1,-1],[0,1],[0,-1],[-1,0],[1,0]];
  const lamps = [];
  positions.forEach(([x,z],i) => {
    const foot = group(world,x*gridSize,0,z*gridSize);
    const color = palette[i], accent = lit(color), shell = solid(color.clone().multiplyScalar(.66));
    const shade = solid(color.clone().multiplyScalar(.18));
    const aura = pool(foot,color,.4,4.7);
    pool(foot,0x030615,.92,3.15).position.y = -.01;
    const mount = group(foot);
    block(mount,dark,1.85,.13,1.85,0,.1,0,.19);
    block(mount,accent,1.84,.045,1.84,0,.172,0,.18);
    block(mount,base,1.88,.14,1.88,0,.26,0,.17);
    block(mount,shade,1.77,.035,1.77,0,.342,0,.14);
    for (const a of [-1,1]) for (const b of [-1,1]) {
      disk(mount,steel,.037,.021,.73*a,.365,.73*b);
    }
    const indicator = lit(color);
    const lamp = halo(mount,color,1.12,.6,-.84,.2,.79);
    const obj = group(mount,0,.36,0);
    const device = {foot,mount,aura,lamp,accent,indicator,lift:0};
    const ring = new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    device.wave = mesh(foot,new T.RingGeometry(1.13,1.15,72),ring,0,.015,0);
    device.wave.rotation.x = -pi/2;
    devices.push(device);

    if (i===0) {
      // Two parallel queues on a processor package.
      for (let n=-3; n<=3; n++) for (const sign of [-1,1]) {
        block(obj,shell,.07,.07,.3,n*.165,.07,.633*sign);
        block(obj,shell,.3,.07,.07,.633*sign,.07,n*.165);
      }
      block(obj,dark,1.32,.19,1.32,0,.16,0,.115);
      block(obj,accent,1.22,.055,1.22,0,.28,0,.095);
      block(obj,steel,1.19,.13,1.19,0,.37,0,.09);
      block(obj,ink,1.08,.04,1.08,0,.456,0,.08);
      for (const x of [-.235,.235]) block(obj,shade,.385,.025,.91,x,.485,0,.055);
      device.tasks = [];
      for (let n=0; n<4; n++) {
        const task = block(obj,n<2?accent:white,.31,.06,.15,-.235,.526,.32-n*.211,.03);
        device.tasks.push(task);
      }
      halo(obj,color,1.75,.22,0,.62,0);
    } else if (i===1) {
      // A three-dimensional laptop with a hinged browser display.
      const laptop = group(obj,0,.075,.035);
      laptop.rotation.y = -.28;
      block(laptop,rim,1.49,.105,1.03,0,0,0,.08);
      block(laptop,base,1.28,.022,.49,0,.058,-.15,.04);
      for (let row=0; row<3; row++) for (let k=0;k<8;k++) {
        block(laptop,steel,.124,.026,.097,(k-3.5)*.15,.08,-.29+row*.14);
      }
      block(laptop,steel,.48,.012,.22,0,.057,.27,.03);
      const screen = group(laptop,0,.06,-.48);
      screen.rotation.x = -.19;
      block(screen,steel,1.49,1.04,.112,0,.52,0,.03);
      block(screen,ink,1.4,.951,.024,0,.52,.064);
      block(screen,indicator,1.31,.1,.02,0,.895,.08);
      for (const x of [-.58,-.50,-.42]) block(screen,dark,.04,.04,.01,x,.89,.095);
      block(screen,white,.66,.058,.02,-.24,.67,.085);
      block(screen,steel,.97,.038,.02,-.085,.51,.085);
      block(screen,steel,.73,.038,.02,-.205,.39,.085);
      block(screen,indicator,.43,.12,.02,-.355,.216,.085);
      halo(screen,color,1.65,.24,0,.45,.2);
    } else if (i===2) {
      // Two stacked letters, with a folded flap and an illuminated seal.
      const letters = group(obj,0,.12,0);
      letters.rotation.y = -.35;
      block(letters,steel,1.28,.21,.65,0,0,0,.08);
      for (const [k,material] of [shell,accent].entries()) {
        const letter = group(letters,0,.48+k*.13,.21-k*.435);
        letter.rotation.x = k?-.22:-.09;
        block(letter,material,1.36,.91,.12,0,0,0,.038);
        const seam = (x1,y1,x2,y2) => {
          const line = block(letter,shade,Math.hypot(x2-x1,y2-y1),.044,.023,(x1+x2)/2,(y1+y2)/2,.069);
          line.rotation.z = Math.atan2(y2-y1,x2-x1);
        };
        seam(-.665,.38,0,-.115);
        seam(0,-.115,.665,.38);
        seam(-.665,-.42,-.22,.042);
        seam(.665,-.42,.22,.042);
        disk(letter,white,.072,.04,0,-.106,.094).rotation.x = pi/2;
        if (k) device.second = letter;
      }
    } else if (i===3) {
      // API rack with status LEDs and machined air vents.
      for (let row=0;row<3;row++) {
        const blade = group(obj,0,.17+row*.34,0);
        block(blade,shade,1.36,.305,1.17,0,0,0,.086);
        block(blade,base,1.38,.254,1.19,0,.015,0,.086);
        block(blade,steel,1.34,.045,1.14,0,.15,0,.08);
        block(blade,accent,1.16,.037,.025,0,-.108,.591);
        for (let k=0;k<5;k++) block(blade,ink,.028,.138,.059,-.69,.01,k*.14-.28);
        for (let k=0;k<3;k++) {
          block(blade,k===2?white:accent,.072,.064,.03,k*.141-.48,.02,.599);
        }
        lamps.push(halo(blade,color,.65,.65,-.39,.02,.636));
        block(blade,steel,.39,.045,.02,.34,.02,.6);
      }
      for (let k=0;k<5;k++) block(obj,base,.044,.024,.68,k*.115-.23,1.033,0);
    } else if (i===4) {
      // The scope shows one pulse per observed socket write.
      const stand = group(obj);
      stand.rotation.y = -.43;
      block(stand,steel,1.3,.14,.67,0,.08,0,.07);
      const scope = group(stand,0,.62,0);
      scope.rotation.x = -.3;
      block(scope,shell,1.48,.65,.95,0,0,0,.094).rotation.x = pi/2;
      block(scope,shade,1.41,.054,.88,0,0,.33,.079).rotation.x = pi/2;
      for (const y of [-.19,.15]) {
        disk(scope,steel,.108,.095,.559,y,.389).rotation.x = pi/2;
        disk(scope,white,.077,.016,.559,y,.441).rotation.x = pi/2;
      }
      const screen = group(scope,-.114,0,.365);
      block(screen,ink,1.1,.035,.76,0,0,0,.05).rotation.x = pi/2;
      for (let k=-2;k<=2;k++) {
        block(screen,shade,.012,.69,.006,k*.18,0,.021);
        block(screen,shade,1.03,.012,.006,0,k*.135,.021);
      }
      block(screen,accent,1.02,.04,.012,0,-.146,.028);
      for (const x of [-.237,.237]) {
        const spike = group(screen,x,-.146,.043);
        for (const side of [-1,1]) {
          block(spike,white,.052,.437,.015,side*.063,.196,0).rotation.z = side*.31;
        }
        halo(spike,color,.63,.95,0,.31,.02);
        if (x>0) device.second = spike;
      }
    } else {
      for (let row=0;row<3;row++) {
        const plate = group(obj,0,.197+row*.347,0);
        disk(plate,shade,.64,.319,0,0,0);
        disk(plate,accent,.65,.044,0,-.113,0);
        disk(plate,base,.646,.187,0,.008,0);
        disk(plate,shell,.65,.053,0,.135,0);
        for (let k=-1;k<=1;k++) {
          const led = group(plate);
          led.rotation.y = k*.155-.48;
          block(led,white,.047,.046,.026,0,.012,.65);
        }
      }
      disk(obj,shade,.539,.036,0,1.055,0);
      disk(obj,indicator,.417,.038,0,1.074,0);
      const check = group(obj,0,1.104,0);
      check.rotation.y = -pi/4;
      block(check,ink,.27,.032,.078,-.143,0,.051).rotation.y=-pi/4;
      block(check,ink,.45,.032,.078,.09,0,-.012).rotation.y=pi/4;
      device.check = check;
    }
  });

  // Route one packet through the selected component. Parallel rails and
  // a fading tail make the direction visible even in a paused frame.
  const links = [[1,3],[3,0],[0,2],[0,4],[0,5]].map(([from,to]) => {
    const start = devices[from].foot.position.clone();
    const end = devices[to].foot.position.clone();
    const center = start.clone().lerp(end,.5);
    const track = group(world,center.x,.12,center.z);
    track.rotation.y = Math.atan2(start.z-end.z,end.x-start.x);
    block(track,base,1.94,.09,.26);
    for (const side of [-.135,.135]) block(track,steel,1.92,.025,.018,0,.051,side);
    const strip = lit(0xbde4ff);
    block(track,strip,1.92,.026,.062,0,.052);
    const packet = group(track,0,.122,0);
    const geometry = new T.SphereGeometry(.069,14,10);
    mesh(packet,geometry,white,0,0,0);
    const glow = halo(packet,0xffffff,.79,.96,0,0,0);
    for (let j=1;j<=7;j++) {
      const bead = mesh(packet,geometry,strip,-j*.059,0,0);
      bead.scale.setScalar(1-j*.114);
    }
    return {from,to,strip,packet,glow};
  });

  let active=0, variant=0, playing=false, time=0, last=0, raf;
  let transfer=0;
  function paint(dt) {
    const pulse=.5+.5*Math.sin(time*3.1);
    time+=dt;
    devices.forEach((unit,i) => {
      const selected=i===active;
      const target=selected ? .128:0;
      unit.lift=playing?unit.lift+(target-unit.lift)*(1-Math.exp(-dt*9)):target;
      unit.mount.position.y=unit.lift+(selected ? .036*pulse:0);
      const cycle = ((time+.52)%2)/2;
      unit.wave.visible = selected;
      unit.wave.scale.setScalar(1+cycle*.75);
      unit.wave.material.opacity = .68*(1-cycle)**2;
      unit.lamp.material.opacity=selected ? .7+.3*pulse:.32;
      unit.aura.material.opacity=selected ? .5+.18*pulse:.14;
      unit.accent.color.copy(palette[i]).multiplyScalar(selected?1 : .63);
    });
    const changed = i => active===i && variant===1;
    const target = Number(changed(0));
    transfer = playing ? Math.max(0, Math.min(1, transfer+(target?1:-1)*dt*1.95)) : target;
    devices[0].tasks.forEach((task,n) => {
      if (n<2) return;
      const move = transfer*transfer*(3-2*transfer);
      task.position.x = -.235 + .47*move;
      task.position.z = .32-(n-2*move)*.211;
      task.position.y = .526+.34*Math.sin(pi*move);
    });
    devices[1].indicator.color.set(changed(1)?'#78ffb8':projects[1].accent);
    devices[2].second.visible=!changed(2);
    lamps.forEach((lamp,i) => {lamp.material.opacity=active===3 ? .6+.4*Math.sin(time*(variant?12:3)+i):.32;});
    devices[4].second.visible=active!==4 || changed(4);
    devices[5].check.visible=!changed(5);
    devices[5].indicator.color.set(changed(5)?'#ffc65c':projects[5].accent);
    links.forEach(({from,to,strip,packet,glow},i) => {
      const on=active===to || active===from;
      strip.color.copy(on?palette[active]:palette[to]).multiplyScalar(on ? .68 : .13);
      packet.visible=on;
      packet.position.x=((time*(changed(3)?1.7 : .62)+i*.255+.32)%1-.5)*1.78;
      glow.material.color.copy(palette[active]);
    });
    renderer.render(scene,camera);
  }
  function tick(now) {
    if (now-last >= 1000/40) {
      paint(Math.min(.08,(now-last)/1000));
      last=now;
    }
    raf=requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(2,Math.max(1.5,window.devicePixelRatio)));
    renderer.setSize(model.clientWidth,model.clientHeight,false);
    paint(0);
  }).observe(model);
  return {
    select(slug,choice) {
      active=projects.findIndex(project => project.slug===slug);
      variant=choice;
      time=0;
      paint(0);
    },
    play(enabled) {
      playing=enabled;
      cancelAnimationFrame(raf);
      if (playing) {
        last=performance.now();
        raf=requestAnimationFrame(tick);
      }
    }
  };
}
