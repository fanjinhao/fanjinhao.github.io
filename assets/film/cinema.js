(async function startCinema() {
  const canvas = document.querySelector('#film');
  const screen = document.querySelector('.screen');
  const play = document.querySelector('#play');
  const seek = document.querySelector('#seek');
  const opening = document.querySelector('#opening');
  const ending = document.querySelector('#ending');
  const time = document.querySelector('#time');
  const chapters = [...document.querySelectorAll('.chapters button')];
  const mark = document.querySelector('.mark');
  const hint = document.querySelector('.touch-hint');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = Number(seek.max);
  const load = file => new Promise((resolve,reject)=>{
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = '/assets/film/'+file+'.webp';
  });
  let film;
  try {
    film = makeFilm(canvas, ...await Promise.all(['station','valley','passenger'].map(load)));
  } catch {
    document.querySelector('.poster').style.opacity = '1';
    ending.style.opacity = '1';
    opening.style.opacity = '0';
    ending.setAttribute('aria-hidden','false');
    return;
  }
  let clock=0, previous=null, frame=0, running=!preference.matches, onScreen=true;
  let width=0,height=0,lastSecond=-1, activeChapter=-1;
  let targetX=0,targetY=0,offsetX=0,offsetY=0;
  const echoes=[];
  const ctx=canvas.getContext('2d');
  const clamp=n=>Math.max(0,Math.min(1,n));
  const format=n=>'00:'+String(Math.floor(n)).padStart(2,'0');

  function paint() {
    film.draw(clock,offsetX,offsetY);
    for(const e of echoes) {
      const fade=1-e.age/2.6,x=e.x*width,y=e.y*height;
      ctx.save();ctx.globalAlpha=clamp(fade);
      ctx.strokeStyle='#ffe6c7';ctx.lineWidth=1;
      const r=4+e.age*24;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.globalAlpha*=.42;ctx.stroke();
      ctx.globalAlpha=clamp(fade);
      const ray=2+6*fade;
      ctx.beginPath();ctx.moveTo(x-ray,y);ctx.lineTo(x+ray,y);
      ctx.moveTo(x,y-ray);ctx.lineTo(x,y+ray);ctx.stroke();ctx.restore();
    }
    opening.style.opacity = String(clamp((4.9-clock)/1.2));
    ending.style.opacity = String(clamp((clock-40.1)/2.5));
    ending.setAttribute('aria-hidden',String(clock<40.1));
    seek.value = String(clock);
    seek.style.setProperty('--progress',(clock/duration*100)+'%');
    const second=Math.floor(clock);
    if(second!==lastSecond) {
      time.textContent=format(clock);
      seek.setAttribute('aria-valuetext',second+' 秒，共 48 秒');
      lastSecond=second;
    }
    let index=0;
    while(index+1<chapters.length && Number(chapters[index+1].dataset.start)<=clock)index++;
    const start=Number(chapters[index].dataset.start);
    const end=index+1<chapters.length?Number(chapters[index+1].dataset.start):duration;
    chapters[index].style.setProperty('--travel',String(clamp((clock-start)/(end-start))));
    mark.style.setProperty('--orbit',(-32+clock*2.2)+'deg');
    if(index!==activeChapter) {
      chapters.forEach((c,i)=>{if(i===index)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current');});
      activeChapter=index;
    }
  }
  function tick(stamp) {
    frame=0;
    if(document.hidden||!onScreen){previous=null;return;}
    const elapsed=previous===null?0:Math.min(.15,(stamp-previous)/1000);
    previous=stamp;
    if(running){
      clock+=elapsed;
      if(clock>duration)clock=0;
    }
    const follow=1-Math.exp(-elapsed*6);
    offsetX+=(targetX-offsetX)*follow;offsetY+=(targetY-offsetY)*follow;
    for(let i=echoes.length-1;i>=0;i--){echoes[i].age+=elapsed;if(echoes[i].age>=2.6)echoes.splice(i,1);}
    paint();
    if(running||echoes.length)schedule();
    else previous=null;
  }
  function schedule() {
    if(!frame&&onScreen&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function toggle(value) {
    running=value;
    play.classList.toggle('playing',running);
    play.setAttribute('aria-label',running?'暂停短片':'播放短片');
    previous=null;
    schedule();
  }
  function jump(value) {
    clock=Math.min(duration,Math.max(0,value));previous=null;echoes.length=0;paint();
  }
  function resize(){
    const box=screen.getBoundingClientRect();width=box.width;height=box.height;
    film.resize(width,height,Math.min(devicePixelRatio||1,2));
    paint();
  }
  new ResizeObserver(resize).observe(screen);
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;previous=null;if(onScreen)schedule();}).observe(screen);
  document.addEventListener('visibilitychange',()=>{previous=null;if(!document.hidden)schedule();});
  play.addEventListener('click',()=>toggle(!running));
  seek.addEventListener('input',()=>jump(Number(seek.value)));
  chapters.forEach(c=>c.addEventListener('click',()=>jump(Number(c.dataset.start))));
  preference.addEventListener('change',event=>{targetX=targetY=offsetX=offsetY=0;toggle(!event.matches);});
  canvas.addEventListener('pointermove',event=>{
    if(preference.matches||!running)return;
    const r=canvas.getBoundingClientRect();
    targetX=2*(event.clientX-r.left)/r.width-1;targetY=2*(event.clientY-r.top)/r.height-1;
  });
  canvas.addEventListener('pointerleave',()=>{targetX=targetY=0;});
  canvas.addEventListener('click',event=>{
    const r=canvas.getBoundingClientRect();
    if(echoes.length>=8)echoes.shift();
    echoes.push({x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height,age:preference.matches?2:0});
    hint.hidden=true;schedule();
  });
  document.querySelector('.transport').hidden=false;
  document.querySelector('.chapters').hidden=false;
  hint.hidden=false;
  resize();toggle(running);
})();
