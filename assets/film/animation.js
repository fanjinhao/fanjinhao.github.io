// Screen-space characters and vehicles share a deterministic clock with the landscape.
function makeFilm(canvas, station, valley, passenger) {
  const ctx = canvas.getContext('2d');
  const TAU = Math.PI * 2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { const x = clamp(v); return x*x*(3-2*x); };
  const ramp = (t,a,b) => ease((t-a)/(b-a));
  let w = 1, h = 1;
  const seed = i => {const a = Math.sin(i*127.1+73.6)*43758.5453; return a-Math.floor(a);};
  const stars = Array.from({length:360},(_,i)=>({x:seed(i+1),y:seed(i+401),z:seed(i+801),a:seed(i+1201)}));
  const route = [[.23,.54],[.46,.37],[.73,.47]];

  function path(points, fill, stroke, width=1) {
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function circle(x,y,r,color) {
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();
  }
  function glow(x,y,r,strength=1, tint='255,193,130') {
    if(r<=0||strength<=0) return;
    ctx.save();ctx.globalAlpha*=clamp(strength);
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+tint+',.95)');g.addColorStop(.16,'rgba('+tint+',.45)');
    g.addColorStop(1,'rgba('+tint+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    circle(x,y,r*.075,'#fff1d1');ctx.restore();
  }
  function backdrop(image,zoom,fx,fy) {
    const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)*zoom;
    const width=image.naturalWidth*scale,height=image.naturalHeight*scale;
    ctx.drawImage(image,(w-width)*fx,(h-height)*fy,width,height);
  }
  function night(amount) {
    ctx.fillStyle='rgba(7,11,31,'+clamp(amount)+')';ctx.fillRect(0,0,w,h);
  }
  function ferry(x,y,size,t) {
    ctx.save();ctx.translate(x,y+Math.sin(t*2)*size*.008);ctx.scale(size,size);
    const jet=ctx.createLinearGradient(-1.5,0,-.37,0);
    jet.addColorStop(0,'#c4d0ff00');jet.addColorStop(.78,'#b8d0ff55');jet.addColorStop(1,'#fff3da');
    path([[-1.5,.07],[-.39,.005],[-.36,.085]],jet);
    path([[-.52,.035],[-.48,-.065],[-.28,-.075],[-.15,-.15],[.27,-.14],[.5,-.035],[.57,.035],[.36,.09],[-.38,.09]],'#252839','#a8a0aa',.009);
    path([[-.45,.06],[-.2,.15],[.25,.11],[.34,.055]],'#111625');
    path([[-.34,-.018],[-.23,-.059],[.26,-.059],[.36,-.017]],'#c7a58b');
    ctx.fillStyle='#59515a';
    for(let i=0;i<8;i++)ctx.fillRect(-.29+i*.083,-.06,.008,.05);
    circle(.43,.024,.014,'#ffd7a1');glow(-.44,.05,.11,.78,'174,208,255');
    ctx.restore();
  }
  // Articulated figure: independent feet, coat, elbow, neck, bag and ticket.
  function traveller(x,ground,size,phase,stride,look,wind) {
    ctx.save();ctx.translate(x,ground);ctx.scale(size,size);
    const swing=Math.sin(phase)*stride;
    const bounce=Math.abs(Math.cos(phase))*stride*2;
    const sway=wind*1.6;
    const outline='#6c6470',coat='#282e3b';
    function leg(offset,colour) {
      const knee=[offset*.60+2,-23-Math.max(0,-offset)*.24];
      const foot=[offset*1.12,-2-Math.max(0,-offset)*.25];
      path([[-2,-46+bounce],knee,foot],null,colour,7);
      path([[foot[0]-3,foot[1]-2],[foot[0]+3,foot[1]-1],[foot[0]+7,foot[1]+2],[foot[0]-3,foot[1]+2]],'#171a24');
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    leg(-swing*15,'#202334');leg(swing*15,'#373746');
    ctx.translate(0,bounce);
    path([[-9,-79],[5,-81],[10,-69],[7,-50],[10+sway,-39],[-15+sway,-41],[-11,-56]],coat,outline,.65);
    path([[-11,-77],[-3,-75],[-7,-49],[-13,-43]],'#1f2737');
    path([[-8,-77],[2,-81],[5,-76],[-1,-73]],'#5d5962');
    // The rim-lit nose follows the rotating neck as the gaze leaves the paper.
    ctx.save();ctx.translate(0,-81);ctx.rotate(.28-.82*look);
    path([[-4,0],[-5,-8],[-6,-12],[-5,-18],[0,-20],[6,-18],[8,-13],[7,-10],[10,-7],[7,-6],[6,-3],[2,-2],[2,1]],'#756572','#a38d88',.5);
    path([[-6,-8],[-8,-14],[-6,-20],[0,-22],[6,-20],[8,-16],[5,-15],[3,-16],[1,-12],[-2,-11],[-3,-6]],'#232635');
    path([[3.3,-11.5],[5.5,-11.9]],null,'#372f38',.7);
    path([[-1.6,-9],[-.4,-10.1],[.5,-8.7],[-.6,-7.2]],null,'#7d6467',.7);
    path([[7.2,-4.9],[5.3,-4.8]],null,'#6c515a',.55);
    ctx.restore();
    path([[-4,-70],[-6,-54],[-8,-46]],null,'#55525b',.65);
    path([[-7,-56],[-1,-57],[-2,-53],[-6,-52]],null,'#46444f',.65);
    const wrist=[12+Math.cos(phase)*stride*5, -65+look*18];
    path([[4,-74],[10,-60],wrist],null,'#464958',5.1);
    ctx.save();ctx.translate(...wrist);ctx.rotate(-.23+look*.9);
    path([[-2,1],[0,-7],[9,-8],[8,0]],'#ddd0b2');path([[2,-5],[7,-6]],null,'#8b8580',.7);ctx.restore();
    const hand=[-8-swing*5,-52+Math.sin(phase)*stride];
    path([[-8,-74],[-12-swing*2,-63],hand],null,'#313a4a',5.8);
    ctx.save();ctx.translate(...hand);ctx.rotate(swing*.18+Math.sin(phase*.6)*.025);
    path([[-5,9],[-2,1],[1,0],[5,9]],null,'#b3a495',1.5);
    path([[-7,8],[7,8],[9,24],[-8,24]],'#69645f','#91847a',.6);
    path([[-4,9],[-5,21],[3,22]],null,'#625d59',.9);
    path([[3,8],[4,1],[7,-3],[6,5],[10,0],[9,7]],'#69725a');ctx.restore();
    ctx.restore();
  }
  function foreground(t,amount) {
    // Nearby rock, viaduct supports and wires travel at different speeds.
    const y=h*.94;
    for(let j=0;j<2;j++){
      const step=w*(.11+j*.03),speed=w*(.07+j*.09);
      const shift=t*speed/step,whole=Math.floor(shift),fraction=shift-whole;
      const pts=[[-step,h+2]];
      for(let i=-1;i<Math.ceil(w/step)+2;i++)pts.push([(i-fraction)*step,y-(seed(i+whole+j*130)*.07+j*.01)*h]);
      pts.push([w+step,h+2]);path(pts,j?'#171d2b':'#292f3d');
    }
    ctx.save();ctx.globalAlpha=amount*.72;
    const gap=w*.49,offset=(t*w*.34)%gap;
    for(let x=-offset;x<w;x+=gap)path([[x,h*.94],[x+1,h*.75],[x+4,h*.75],[x+6,h*.94]],'#212635');
    ctx.restore();
  }
  function crossing(t){
    const motion=clamp((t-4)/9);
    backdrop(valley,1.16,.10+.72*motion,.56);
    night(.13*motion);
    for(let i=0;i<3;i++){
      const x=w*(.27+i*.27-motion*.25),y=h*(.68-i*.045);
      glow(x,y,Math.max(8,w*.011),.65+.35*Math.cos((t-i*.28)*4));
    }
    ferry(w*(.12+motion*.77),h*(.43+.052*Math.sin(motion*Math.PI)),Math.min(w*.17,h*.27),t);
    foreground(t,1);
  }
  function stationView(t,px,py) {
    backdrop(station,1.045,.76+.012*px,.48+.022*py);
    if(t<7){
      ferry(w*(.1+t*.078),h*(.26+t*.032),Math.min(w*.024,h*.05)*(1+t*.35),t);
      return;
    }
    const dusk=ramp(t,14,22);
    night(.60*dusk);
    const horizon=h*.66;
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,horizon);ctx.clip();
    const x=w*.39,y=horizon-h*.08+h*.13*ramp(t,13,22);
    glow(x,y,h*.10,1-dusk*.6);circle(x,y,h*.021,'#ffdfaa');ctx.restore();
    const floor=h*.902;
    path([[0,floor+h*.035],[w*.45,floor],[w,floor-h*.043],[w,h],[0,h]],'#161b2b');
    path([[0,floor+h*.035],[w*.45,floor],[w,floor-h*.043]],null,'#9a7880',1.5);
    const walk=ramp(t,12,20.8),xPos=.18+.35*walk;
    traveller(w*xPos,floor+h*(.035-xPos*.078),h*.0022,t*5.9,1-ramp(t,19,21),ramp(t,21,23)*.15,Math.sin(t*2));
  }
  function platform(t,px,py){
    // Counter-motion of the platform and distant valley reveals the passenger at rest.
    const lift=ramp(t,25,32),walk=1-ramp(t,23,25);
    backdrop(valley,1.26,.60+.06*lift+px*.012,.72-.43*lift+py*.015);night(.54+.13*lift);
    const ground=h*.94;
    path([[0,ground-8],[w,ground-2],[w,h],[0,h]],'#171a28');
    const person=w*(.53+.06*ramp(t,23,25));
    const height=h*(.0025+.0010*lift);
    traveller(person,ground,height,t*5.9,walk,lift,Math.sin(t*1.72));
    // Three familiar lamps pass across the ferry glass and remain as afterimages.
    for(let i=0;i<3;i++){
      const base=route[i],x=w*(base[0]-.065*Math.sin((t-23)*.17));
      const y=h*(base[1]+.20*(1-lift));
      glow(x,y,Math.max(8,h*.023),(.32+.62*lift)*(.8+.2*Math.cos(t*3-i)));
    }
  }
  function windowSeat(t,px,py){
    const drift=ramp(t,30,36);
    backdrop(passenger,1.08+drift*.075,.59+px*.015,.87-.72*drift+py*.01);
    night(.09+drift*.13);
    for(let i=0;i<3;i++){
      const x=(.46-(t-30)*.055-i*.074)*w;
      glow(x,h*(.61+i*.018),h*.022, .45*(1-drift*.65));
    }
  }
  function heavens(t,px,py){
    const climb=ramp(t,34,43);
    backdrop(station,1.10+climb*.37,.69+px*.023,.38-climb*.35+py*.012);
    night(.27+.20*climb);
    const openness=ramp(t,34,39);
    for(const s of stars){
      const depth=.46+s.z*.65;
      const spread=1+climb*depth*.38;
      const x=(.5+(s.x-.5)*spread+.012*px*depth)*w;
      const y=(.32+(s.y*.71-.32)*spread+climb*.055*depth+.013*py*depth)*h;
      const brightness=openness*(.4+.6*s.a)*(.78+.22*Math.sin(t*(.6+s.z)+s.x*55));
      circle(x,y,.5+s.z*1.0,'rgba(220,227,255,'+brightness+')');
    }
    const dots=route.map(([x,y])=>[(.34+x*.65+px*.012)*w,(y*.64+py*.01)*h]);
    const connect=ramp(t,36.5,41.5)*2;
    for(let i=0;i<2;i++){
      const f=clamp(connect-i),a=dots[i],b=dots[i+1];
      path([a,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]],null,'rgba(246,207,171,.56)',1);
    }
    dots.forEach(([x,y],i)=>{
      const lit=ramp(t,34.8+i*.83,36.5+i*.83);
      glow(x,y,h*.035,lit*(.85+.15*Math.cos(t*2-i)));
      if(lit>.8){
        const ray=h*.009*(.85+.15*Math.sin(t+i));
        path([[x-ray,y],[x+ray,y]],null,'#fde4c8',.8);
        path([[x,y-ray],[x,y+ray]],null,'#fde4c8',.8);
      }
    });
  }
  function mix(t,start,fn) {
    const a=ramp(t,start,start+1.2);
    if(a>0){ctx.save();ctx.globalAlpha=a;fn();ctx.restore();}
  }
  function draw(t,px=0,py=0){
    ctx.clearRect(0,0,w,h);
    if(t<5.7)stationView(t,px,py);
    if(t>=4.5&&t<13.2)mix(t,4.5,()=>crossing(t));
    if(t>=12&&t<24.2)mix(t,12,()=>stationView(t,px,py));
    if(t>=23&&t<31.2)mix(t,23,()=>platform(t,px,py));
    if(t>=30&&t<36.2)mix(t,30,()=>windowSeat(t,px,py));
    if(t>=35)mix(t,35,()=>heavens(t,px,py));
  }
  function resize(width,height,dpr){
    w=width;h=height;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  return {draw,resize};
}
