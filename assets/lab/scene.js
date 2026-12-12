(() => {
  const canvas = document.querySelector('#scene');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const names = ['三叶结', '环面', '八字结'];
  const tau = Math.PI * 2;
  const rings = 132;
  const sides = 22;
  const palettes = ['182,255,127', '101,237,219', '206,165,255'];

  function curve(t, shape) {
    if (shape === 1) return [1.54 * Math.cos(t), 1.54 * Math.sin(t), .19 * Math.sin(3*t)];
    const lobes = shape === 0 ? 3 : 2;
    const r = 1.17 + .60 * Math.cos(lobes * t);
    const turns = shape === 0 ? 2 : 3;
    return [r * Math.cos(turns*t), r * Math.sin(turns*t), .78 * Math.sin((shape === 0 ? 3 : 4)*t)];
  }
  function unit(v) {
    const d = Math.hypot(...v);
    return v.map(n => n/d);
  }
  function cross(a,b) {
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  }
  function mesh(shape) {
    const points = [];
    for (let i=0; i<rings; i++) {
      const t = tau*i/rings;
      const c = curve(t,shape);
      const tangent = unit(curve(t+.0001,shape).map((n,k) => n-c[k]));
      const u = unit(cross(tangent,[0,0,1]));
      const v = cross(tangent,u);
      for (let j=0; j<sides; j++) {
        const a = tau*j/sides;
        const radius = shape === 1 ? .52 : .265;
        points.push(c.map((n,k) => n + radius * (u[k]*Math.cos(a) + v[k]*Math.sin(a))));
      }
    }
    return points;
  }
  const models = names.map((_,i) => mesh(i));
  const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('#motion');
  const caption = document.querySelector('#shape');
  let form = 0;
  let running = !motionPref.matches;
  let time = 0;
  let yaw = -.19, pitch = -.36;
  let frame = 0, last = 0, visible = true;
  let viewportWidth = 820, viewportHeight = 570;
  let drag = null;

  function draw() {
    const w = viewportWidth, h = viewportHeight;
    ctx.clearRect(0,0,w,h);
    const size = Math.min(w/4.95, h/4.65);
    const cx = Math.cos(pitch), sx = Math.sin(pitch);
    const cy = Math.cos(yaw + time*.22), sy = Math.sin(yaw + time*.22);
    const roll = -.32 + .09*Math.sin(time*.33);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const midX = w*.5, midY = h*.50;
    const projection = models[form].map(([x,y,z]) => {
      const ax = cy*x + sy*z, az = cy*z - sy*x;
      const ay = cx*y - sx*az, depth = sx*y + cx*az;
      const k = size*6/(6-depth);
      return [midX + (ax*cr-ay*sr)*k, midY + (ax*sr+ay*cr)*k, depth];
    });

    // Group edges by camera depth so the far side reads as a dim internal lattice.
    const tones = Array.from({length:12}, () => new Path2D());
    function edge(a,b) {
      const p = projection[a], q = projection[b];
      const level = Math.max(0,Math.min(11,Math.floor((p[2]+q[2]+4)*1.55)));
      tones[level].moveTo(p[0],p[1]);
      tones[level].lineTo(q[0],q[1]);
    }
    for (let i=0;i<rings;i++) {
      const next = (i+1)%rings;
      for (let j=0;j<sides;j++) {
        edge(i*sides+j,next*sides+j);
        if (i%2===0) edge(i*sides+j,i*sides+(j+1)%sides);
      }
    }
    for (let i=0;i<tones.length;i++) {
      const t = i/11;
      ctx.lineWidth = .55 + t*.85;
      ctx.strokeStyle = 'rgba('+palettes[form]+','+(.08+.88*t*t)+')';
      ctx.stroke(tones[i]);
    }
    // Travelling highlights follow the surface, sharing the exact mesh projection.
    for (let j=0;j<5;j++) {
      const i = (Math.floor(time*8)+j*27)%rings;
      const [x,y,z] = projection[i*sides+(j*3)%sides];
      if(z<-.25) continue;
      ctx.beginPath(); ctx.arc(x,y,Math.max(1.4,size*.019),0,tau);
      ctx.shadowColor = 'rgb('+palettes[form]+')'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#edffe1'; ctx.fill(); ctx.shadowBlur = 0;
    }
  }
  function tick(now) {
    frame = 0;
    if (!running || !visible || document.hidden) return;
    if (last) time += Math.min(.09,(now-last)/1000);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    motion.textContent = running ? '暂停动画' : '播放动画';
    document.body.classList.toggle('paused', !running);
    if (visible && !document.hidden && running) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    viewportWidth = box.width; viewportHeight = box.height;
    canvas.width = Math.round(box.width*dpr); canvas.height = Math.round(box.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('click', () => { running = !running; sync(); });
  motionPref.addEventListener('change', e => { running = !e.matches; sync(); });
  document.querySelector('#next').addEventListener('click', () => {
    form = (form+1)%models.length;
    caption.textContent = names[form];
    canvas.setAttribute('aria-label','可拖动旋转的三维线框作品：'+names[form]);
    draw();
  });
  canvas.addEventListener('keydown', e => {
    const step = .14;
    switch (e.key) {
      case 'ArrowLeft': yaw -= step; break;
      case 'ArrowRight': yaw += step; break;
      case 'ArrowUp': pitch -= step; break;
      case 'ArrowDown': pitch += step; break;
      default: return;
    }
    e.preventDefault();
    draw();
  });
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = [e.clientX,e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    yaw += (e.clientX-drag[0])*.009;
    pitch += (e.clientY-drag[1])*.009;
    drag = [e.clientX,e.clientY];
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => { drag=null; });
  document.querySelector('.controls').hidden = false;
  sync();
})();
