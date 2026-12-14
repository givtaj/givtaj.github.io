// Project the same points as the shaders into the overlay in CSS pixels.
// The SVG links double as a small interactive diagram when WebGL is unavailable.
function createDiagram() {
  const box = document.querySelector('.diagram');
  const svg = box.querySelector('.connections');
  const markers = box.querySelector('.markers');
  const routes = [
    ['Client','API','Queue','Worker'],
    ['First try','Retry 1','Retry 2'],
    ['Worker A','Worker B'],
    ['Save','Lost reply','Retry','Read API'],
    ['Browser','Stoplight','API'],
    ['Clients','API 1','API 2','API 3','API 4'],
    ['Node.js','First write','Retry']
  ];
  const rotate = (x,y,a) => [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)];
  function anchors(i, {control,turn,tilt,roll}) {
    switch (i) {
      case 0: return [-1.425,-.475,.475,1.425].map(x=>rotate(x,0,roll));
      case 1: return [0,1,2].map(n=>{
        const angle = n*4*Math.PI/3;
        const x = .93*Math.cos(angle), y = .93*Math.sin(angle);
        return rotate(x,y*Math.cos(.23*Math.sin(turn*1.6)+tilt-.42),roll+turn*.42);
      });
      case 2: return [[-.71,-.44],[.71,.44]];
      case 3: case 6: return flowArt.anchors(i,control,turn,tilt,roll);
      case 4: return [-1.32,0,1.32].map(x=>rotate(x*Math.cos(.61+.18*Math.sin(turn)+.24*(tilt-.25)),0,.36+roll));
      case 5: return [[-1,0],[.94,-.84],[.94,-.28],[.94,.28],[.94,.84]].map(([x,y])=>{
        const pitch=tilt-.25+.22*Math.sin(turn);
        const yaw=.29*Math.sin(turn*1.24);
        return rotate(x*Math.cos(yaw)-y*Math.sin(pitch)*Math.sin(yaw),y*Math.cos(pitch),roll);
      });
    }
  }

  let scene = -1;
  function show(index, {x,y,r,w,h,top,bottom}, values, active, simple) {
    if (box.hidden !== (index<0)) box.hidden = index<0;
    if (index<0) return;
    if (scene!==index) {
      scene=index;
      markers.replaceChildren(...routes[index].map(name=>{
        const label=document.createElement('span');
        label.textContent=name;
        return label;
      }));
      svg.innerHTML = '<path class="route"/>'+routes[index].map(()=>'<g><path/><circle r="3"/></g>').join('');
    }
    // Measure the labels together, before updating any SVG or CSS positions.
    const widths=Array.from(markers.children,label=>label.offsetWidth);
    const coords=anchors(scene,values).map(([a,b])=>[x+a*r,y-b*r]);
    const links=coords.map(([a,b],n)=>{
      if (scene===6) return 'M'+x+','+y+' L'+a+','+b;
      if (scene===5) return 'M'+coords[0].join(',')+' L'+a+','+b;
      return (n?'L':'M')+a+','+b;
    }).join(' ');
    svg.firstElementChild.setAttribute('d',links+(scene===1?'Z':''));
    const reserved=[];
    const bound=(v,a,b)=>Math.max(a,Math.min(v,b));
    coords.forEach(([a,b],n)=>{
      const label=markers.children[n], g=svg.children[n+1];
      const width=widths[n];
      const left = bound(a,width/2+8,w-width/2-8);
      const above = (scene===3 ? n%2 : (b<y-1 || (b===y && n%2)));
      const gap = bound(.155*r,21,42);
      let cy = bound(b + (above?-gap:gap),top+13,bottom-13);
      for (let j=0;j<5;j++) {
        if (!reserved.some(([u,v,d])=>Math.abs(u-left)<(d+width)/2+4 && Math.abs(v-cy)<26)) break;
        cy=bound(b+(j%2===0?-1:1)*(above?-1:1)*(gap+Math.floor(j/2)*28),top+13,bottom-13);
      }
      reserved.push([left,cy,width]);
      const lit=n===active || (index===5 && n<=values.control);
      label.classList.toggle('lit',lit);
      label.style.transform='translate('+left+'px,'+cy+'px) translate(-50%,-50%)';
      g.classList.toggle('lit',lit);
      g.firstElementChild.setAttribute('d','M'+a+','+b+'L'+left+','+cy);
      g.lastElementChild.setAttribute('cx',a);
      g.lastElementChild.setAttribute('cy',b);
    });
    if (simple) svg.firstElementChild.style.strokeDashoffset = -values.eventTime*120;
  }
  return show;
}
