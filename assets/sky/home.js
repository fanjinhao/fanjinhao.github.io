const icons = {
  planet: [
    '      .......       ',
    '    ..ooooooo..     ',
    '   .ooowwwwoooo.  **',
    '  .oowwwwooooooo.* *',
    '  .owwoooooooo***. *',
    ' .ooooooooo***ooo.* ',
    ' .oooooo***ooooo.*  ',
    ' .ooo***oooooo**.   ',
    ' .***oooooo***oo.   ',
    ' *oooooo***oooo.    ',
    '* .*****oooooo.     ',
    '***..ooooooo..      ',
    '     .......        '
  ],
  person: [
    '    ####    ',
    '   ##  ##   ',
    '   ##  ##   ',
    '   ##  ##   ',
    '    ####    ',
    '            ',
    '  ########  ',
    ' ##      ## ',
    ' ##      ## ',
    ' ########## '
  ],
  stars: [
    '    #     # ',
    '    #    ###',
    '   ###    # ',
    '  ## ##     ',
    '###   ###   ',
    '  ## ##     ',
    '   ###   #  ',
    '    #   ### ',
    '    #    #  ',
    '            '
  ],
  pause: ['##  ##','##  ##','##  ##','##  ##','##  ##','##  ##'],
  play: ['#     ','###   ','##### ','######','##### ','###   ','#     ']
};

function drawIcon(canvas, name) {
  const rows = icons[name];
  canvas.width = Math.max(...rows.map(row => row.length));
  canvas.height = rows.length;
  const ctx = canvas.getContext('2d');
  const colors = {
    '#': getComputedStyle(canvas).color, '.': '#ffd788', o: '#ffad67',
    w: '#ffe7aa', '*': '#fff4d4'
  };
  rows.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === ' ') return;
      ctx.fillStyle = colors[pixel];
      ctx.fillRect(x, y, 1, 1);
    });
  });
}

function drawWordmark() {
  // Each row of the lettering is a bitmap, with three extra rows for the y.
  const glyphs = {
    S: ['01111110','11111111','11000011','11000000','01111110','00111111','00000011','11000011','11111111','01111110'],
    t: ['001100','001100','111111','111111','001100','001100','001100','001100','001111','000111'],
    a: ['0000000','0000000','0111110','0111111','0000011','0111111','1100011','1100011','1111111','0111011'],
    r: ['000000','000000','110111','111111','111000','110000','110000','110000','110000','110000'],
    y: ['0000000','0000000','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111111','0000011','0111111','0111110'],
    X: ['11000011','11000011','01100110','00111100','00011000','00011000','00111100','01100110','11000011','11000011']
  };
  const heading = document.querySelector('h1');
  const label = heading.textContent;
  const canvas = document.createElement('canvas');
  canvas.width = [...label].reduce((n, char) => n + glyphs[char][0].length + 1, -1);
  canvas.height = 13;
  const ctx = canvas.getContext('2d');
  let left = 0;
  for (const char of label) {
    ctx.fillStyle = char === 'X' ? '#ffda88' : '#fff9eb';
    glyphs[char].forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel === '1') ctx.fillRect(left + x, y, 1, 1);
      });
    });
    left += glyphs[char][0].length + 1;
  }
  const text = document.createElement('span');
  text.className = 'screen-reader';
  text.textContent = label;
  canvas.setAttribute('aria-hidden', 'true');
  heading.replaceChildren(text, canvas);
}

const page = document.querySelector('.page');
const sky = document.querySelector('#sky');
const ctx = sky.getContext('2d');
const motion = document.querySelector('#motion');
const about = document.querySelector('#about');
const bio = document.querySelector('#bio');
const explore = document.querySelector('#explore');
const tools = document.querySelector('.observatory');
const clear = document.querySelector('#clear');
const back = document.querySelector('#back');
const guide = document.querySelector('#guide');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const points = [];
let cursor = null;
const stars = Array.from({length: 220}, () => ({
  x: Math.random(), y: Math.random() * .56,
  phase: Math.random() * Math.PI * 2,
  speed: .6 + Math.random() * 1.4, size: Math.random()
}));
let width, height;
let running = !reduced.matches;
let elapsed = 0;
let last = 0;
let animation;

function sparkle(x, y, radius, opacity, color) {
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.fillRect(x - radius, y, 2 * radius + 1, 1);
  ctx.fillRect(x, y - radius, 1, 2 * radius + 1);
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  const starCount = Math.min(stars.length, Math.round(width * height / 1350));
  for (let i = 0; i < starCount; i++) {
    const star = stars[i];
    const light = .6 + .35 * Math.sin(elapsed * star.speed + star.phase);
    const radius = star.size > .96 ? 2 : star.size > .89 ? 1 : 0;
    sparkle(Math.round(star.x * width), Math.round(star.y * height), radius,
      light * (1 - star.y), star.size > .9 ? '#ffe0a6' : '#deeaff');
  }

  // Alternate the origin of each meteor across the sky.
  const pass = Math.floor((elapsed + .3) / 8);
  const progress = (elapsed + .3) % 8 / 1.4;
  if (progress < 1) {
    const startX = [.76, .54, .92, .43][pass % 4];
    const distance = Math.min(width * .34, 190);
    for (let i = 0; i < 42; i++) {
      const x = Math.round(width * startX - distance * progress + i);
      const y = Math.round(height * .12 + (distance * progress - i) * .45);
      sparkle(x, y, i === 0 ? 1 : 0, Math.sin(progress * Math.PI) * (1 - i / 42), '#ffe6bc');
    }
  }
  for (let i = 0; i < 24; i++) {
    const phase = i * 3.27 + elapsed * .63;
    const x = Math.round(width * (.53 + .44 * (i * .618 % 1)) + 6 * Math.sin(phase));
    const y = Math.round(height * (.77 + .18 * (i * .382 % 1)) + 5 * Math.cos(phase * .62));
    sparkle(x, y, 0, .45 + .4 * Math.sin(phase), '#ffcf65');
  }
  ctx.globalAlpha = 1;
  if (cursor) {
    ctx.strokeStyle = '#ffedc0';
    ctx.lineWidth = 1;
    ctx.strokeRect(cursor.x * width - 5, cursor.y * height - 5, 10, 10);
  }
  if (!points.length) return;
  ctx.beginPath();
  for (const p of points) ctx.lineTo(p.x * width, p.y * height);
  ctx.strokeStyle = '#fff1baae';
  ctx.lineWidth = .7;
  ctx.stroke();
  for (const p of points) {
    sparkle(Math.round(p.x * width), Math.round(p.y * height), 3, 1, '#ffebae');
  }
}

function tick(now) {
  if (last) elapsed += Math.min(.1, (now - last) / 1000);
  last = now;
  draw();
  animation = requestAnimationFrame(tick);
}

function syncMotion() {
  cancelAnimationFrame(animation);
  last = 0;
  const pause = inChinese() ? '暂停动效' : 'Pause motion';
  const resume = inChinese() ? '开启动效' : 'Resume motion';
  motion.setAttribute('aria-label', running ? pause : resume);
  motion.title = motion.getAttribute('aria-label');
  drawIcon(motion.querySelector('canvas'), running ? 'pause' : 'play');
  if (running && !document.hidden && !bio.open) animation = requestAnimationFrame(tick);
}

function resize() {
  width = sky.width = Math.round(sky.clientWidth / 2);
  height = sky.height = Math.round(sky.clientHeight / 2);
  draw();
}

function updateGuide() {
  if (!points.length) {
    guide.textContent = inChinese() ? '轻点夜空，连成自己的星座' : 'Tap the sky to draw a constellation';
  } else if (points.length === 1) {
    guide.textContent = inChinese() ? '再点一处，连起两颗星' : 'Tap again to connect two stars';
  } else {
    guide.textContent = inChinese() ? '已点亮 ' + points.length + ' 颗星' : points.length + ' stars connected';
  }
}

function resetStars() {
  points.length = 0;
  clear.disabled = true;
  updateGuide();
  draw();
}

function setExploring(active) {
  cursor = null;
  page.hidden = active;
  tools.hidden = !active;
  document.body.classList.toggle('exploring', active);
  (active ? back : explore).focus();
  draw();
}

function addPoint(x, y) {
  points.push({x, y});
  clear.disabled = false;
  updateGuide();
  draw();
}
sky.addEventListener('click', event => {
  if (tools.hidden) return;
  cursor = null;
  addPoint(event.clientX / sky.clientWidth, event.clientY / sky.clientHeight);
});
clear.addEventListener('click', resetStars);
explore.addEventListener('click', () => setExploring(true));
back.addEventListener('click', () => setExploring(false));
document.addEventListener('keydown', event => {
  if (tools.hidden) return;
  if (event.key === 'Escape') setExploring(false);
  if (event.key === ' ' && cursor) {
    event.preventDefault();
    addPoint(cursor.x, cursor.y);
  }
  if (!event.key.startsWith('Arrow')) return;
  event.preventDefault();
  cursor ??= {x: .5, y: .35};
  const step = event.shiftKey ? .08 : .025;
  const clamp = n => Math.max(.02, Math.min(.98, n));
  if (event.key === 'ArrowRight') cursor.x = clamp(cursor.x + step);
  if (event.key === 'ArrowLeft') cursor.x = clamp(cursor.x - step);
  if (event.key === 'ArrowUp') cursor.y = clamp(cursor.y - step);
  if (event.key === 'ArrowDown') cursor.y = clamp(cursor.y + step);
  guide.textContent = inChinese() ? '方向键移动，空格点亮星星' : 'Move with arrow keys. Press Space to add a star.';
  draw();
});
about.addEventListener('click', () => {
  bio.showModal();
  syncMotion();
});
bio.addEventListener('close', syncMotion);
bio.addEventListener('click', event => {
  if (event.target !== bio) return;
  const box = bio.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) bio.close();
});
motion.addEventListener('click', () => {
  running = !running;
  syncMotion();
});
reduced.addEventListener('change', () => {
  running = !reduced.matches;
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
window.addEventListener('resize', resize);

document.addEventListener('languageupdated', () => {
  syncMotion();
  updateGuide();
});
updateGuide();
const clock = document.querySelector('#clock');
const localTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
function showTime() {
  clock.textContent = localTime.format(new Date());
}

showTime();
setInterval(showTime, 1000);
drawWordmark();
document.querySelectorAll('[data-icon]').forEach(icon => drawIcon(icon, icon.dataset.icon));
document.querySelector('.tools').hidden = false;
document.querySelector('main .actions').hidden = false;
resize();
syncMotion();
