document.documentElement.classList.add('js');

const sections = [...document.querySelectorAll('section')];
const nav = document.getElementById('nav');
const menu = document.getElementById('menu');
const dots = document.getElementById('dots');
const progress = document.getElementById('progress');

// One indicator dot per section
sections.forEach(s => {
  const dot = document.createElement('a');
  dot.href = '#' + s.id;
  dot.setAttribute('aria-label', 'Go to ' + s.id);
  dots.append(dot);
});

// The section crossing the middle of the screen is the active one
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    entry.target.classList.toggle('in', entry.isIntersecting);
    if (!entry.isIntersecting) return;
    document.querySelectorAll('nav a, #dots a').forEach(a =>
      a.classList.toggle('active', a.hash === '#' + entry.target.id));
  });
}, { rootMargin: '-50% 0px -50% 0px' });
sections.forEach(s => observer.observe(s));

// Scroll progress bar
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max ? scrollY / max : 0})`;
}
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Mobile menu
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Projects slide and mountain climb */
const climber = document.getElementById('climber');
const goal = document.getElementById('goal');
const spots = [[170, 305], [280, 240], [365, 150], [450, 40]];
let typer;
function showStep(section, n) {
  const items = section.querySelectorAll('.deck > *, .stops > *');
  items.forEach((item, i) => {
    item.classList.toggle('on', i === n);
    item.classList.toggle('past', i < n);
  });
  if (section.id !== 'journey') return;
  climber.style.transform = `translate(${spots[n][0]}px, ${spots[n][1]}px)`;
  climber.classList.remove('walk'); climber.getBoundingClientRect(); climber.classList.add('walk');
  clearInterval(typer);
  goal.textContent = calm ? goal.dataset.text : '';
  if (n === 3 && !calm) {
    let k = 0;
    typer = setInterval(() => {
      goal.textContent = goal.dataset.text.slice(0, ++k);
      if (k >= goal.dataset.text.length) clearInterval(typer);
    }, 60);
  }
}
climber.style.transform = 'translate(60px, 385px)';
/* Red lightning from a random side */
const canvas = document.getElementById('bolt'), ctx = canvas.getContext('2d');
const light = document.querySelector('.light');
let lastSide = -1, frame;
const rand = (a, b) => a + Math.random() * (b - a);
function strike() {
  const W = canvas.width = innerWidth, H = canvas.height = innerHeight;
  let side; do { side = Math.floor(rand(0, 4)); } while (side === lastSide);
  lastSide = side;
  const [x, y] = [[W, rand(0, H)], [0, rand(0, H)], [rand(0, W), 0], [rand(0, W), H]][side];
  light.style.left = x / W * 100 + '%'; light.style.top = y / H * 100 + '%';
  const end = [rand(.2, .8) * W, rand(.2, .8) * H], bend = [rand(0, W), rand(0, H)];
  const points = [...Array(25).keys()].map(i => {
    const t = i / 24, u = 1 - t, jag = i % 24 ? 18 : 0;
    return [u*u*x + 2*u*t*bend[0] + t*t*end[0] + rand(-jag, jag), u*u*y + 2*u*t*bend[1] + t*t*end[1] + rand(-jag, jag)];
  });
  const start = performance.now();
  cancelAnimationFrame(frame);
  (function draw(now) {
    const age = calm ? 1 : Math.min((now - start) / 1400, 1);
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath();
    points.slice(0, Math.max(2, Math.ceil(age * 75))).forEach(p => ctx.lineTo(...p));
    ctx.strokeStyle = `rgba(255, 45, 65, ${1 - age * .65})`;
    ctx.lineWidth = 3; ctx.shadowColor = '#ff1f35'; ctx.shadowBlur = 22; ctx.stroke();
    if (age < 1) frame = requestAnimationFrame(draw);
  })(start);
}
sections.filter(s => !s.classList.contains('pinned')).forEach(s => {
  new IntersectionObserver(l => { if (l[0].isIntersecting) strike(); }, { rootMargin: '-50% 0px -50% 0px' }).observe(s);
});

/* 3D shapes: random places on every visit, moving with the scroll */
const shapes = [...document.querySelectorAll('.shapes i')].map((el, i) => ({ el, x: rand(0, 90), y: Math.random(), speed: .15 + i * .06 }));
function moveShapes() {
  const span = innerHeight + 260, s = calm ? 0 : scrollY;
  shapes.forEach(o => {
    const y = ((o.y * span - s * o.speed) % span + span) % span - 130;
    o.el.style.left = o.x + '%';
    o.el.style.transform = `translateY(${y}px) rotate(${s * o.speed * .5}deg)`;
  });
}
addEventListener('scroll', moveShapes, { passive: true });
moveShapes();

/* Floating skills: shuffled every visit, press and drag to move one */
const arena = document.querySelector('.arena');
const bubbles = [...arena.children].map(el => ({ el, button: el.firstElementChild, x: 0, y: 0, vx: 0, vy: 0, hover: false, drag: false }));
function turn(b) { const a = rand(0, 6.28); b.vx = Math.cos(a) * .7; b.vy = Math.sin(a) * .7; }
function place(b) {
  const w = b.button.offsetWidth / 2, h = b.button.offsetHeight / 2;
  if (b.x < w) b.vx = Math.abs(b.vx);
  if (b.x > arena.clientWidth - w) b.vx = -Math.abs(b.vx);
  if (b.y < h) b.vy = Math.abs(b.vy);
  if (b.y > arena.clientHeight - h) b.vy = -Math.abs(b.vy);
  b.x = Math.min(Math.max(b.x, w), arena.clientWidth - w);
  b.y = Math.min(Math.max(b.y, h), arena.clientHeight - h);
  b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
}
bubbles.forEach((b, i) => {
  b.x = (i % 2 + rand(.2, .8)) * arena.clientWidth / 2;
  b.y = rand(0, arena.clientHeight);
  turn(b);
  const el = b.button;
  el.onpointerenter = () => b.hover = true;
  el.onpointerleave = () => b.hover = false;
  el.onpointerdown = e => { b.drag = true; el.setPointerCapture(e.pointerId); el.focus(); };
  el.onpointermove = e => {
    if (!b.drag) return;
    const r = arena.getBoundingClientRect();
    b.x = e.clientX - r.left; b.y = e.clientY - r.top;
  };
  el.onpointerup = el.onpointercancel = () => { b.drag = false; turn(b); if (matchMedia('(hover: none)').matches) b.hover = false; };
});
let skillsSeen = false;
new IntersectionObserver(e => skillsSeen = e[0].isIntersecting).observe(arena);
(function float() {
  if (skillsSeen) bubbles.forEach(b => {
    if (!calm && !b.drag && !b.hover) { b.x += b.vx; b.y += b.vy; }
    place(b);
  });
  requestAnimationFrame(float);
})();

/* Read the step and section straight from the scroll position, so none get skipped or stuck */
const pinned = [...document.querySelectorAll('.pinned')];
const nums = [...document.querySelectorAll('.nums button')];
const pill = document.getElementById('pill');
function sync() {
  pinned.forEach(section => {
    const count = section.querySelectorAll('.step').length;
    const n = Math.min(count - 1, Math.max(0, Math.round(-section.getBoundingClientRect().top / (section.offsetHeight / count))));
    if (section.dataset.step === String(n)) return;
    const first = !section.dataset.step;
    section.dataset.step = n;
    showStep(section, n);
    if (section.id === 'journey') nums.forEach((button, i) => button.classList.toggle('on', i === n));
    if (!first) strike();
  });
  const current = sections.filter(s => s.getBoundingClientRect().top <= innerHeight / 2).pop() || sections[0];
  document.querySelectorAll('nav a, #dots a').forEach(a => a.classList.toggle('active', a.hash === '#' + current.id));
  document.body.classList.toggle('on-contact', current.id === 'contact');
  const link = nav.querySelector('a.active');
  Object.assign(pill.style, { width: link.offsetWidth + 'px', height: link.offsetHeight + 'px', transform: `translate(${link.offsetLeft}px, ${link.offsetTop}px)` });
}
nums.forEach((button, i) => button.onclick = () => {
  document.querySelectorAll('#journey .step')[i].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
addEventListener('scroll', sync, { passive: true });
addEventListener('resize', sync);
menu.addEventListener('click', sync);
document.fonts.ready.then(sync);
sync();

/* Skeleton handoff for About and Projects */
function skeleton(deck) {
  const card = deck.querySelector('.card.on');
  if (!card || calm) return;
  card.classList.add('loading');
  clearTimeout(card.timer);
  card.timer = setTimeout(() => card.classList.remove('loading'), 900);
}
document.querySelectorAll('.deck').forEach(deck => {
  new IntersectionObserver(e => { if (e[0].isIntersecting) skeleton(deck); }, { threshold: .4 }).observe(deck);
  new MutationObserver(list => {
    if (list.some(m => m.target.classList.contains('on') && !m.oldValue.split(' ').includes('on'))) skeleton(deck);
  }).observe(deck, { subtree: true, attributeFilter: ['class'], attributeOldValue: true });
});

/* Spread the big bubbles into shuffled corners */
[...bubbles].sort(() => Math.random() - .5).forEach((b, i) => {
  b.x = arena.clientWidth * (i % 2 ? .75 : .25);
  b.y = arena.clientHeight * (i < 2 ? .25 : .75);
});

/* Big bubbles push each other away so none stays hidden */
(function separate() {
  if (skillsSeen) bubbles.forEach((a, i) => bubbles.slice(i + 1).forEach(b => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const min = (a.button.offsetWidth + b.button.offsetWidth) / 2;
    if (d >= min || a.drag || b.drag || a.hover || b.hover) return;
    a.vx = -dx / d * .7; a.vy = -dy / d * .7;
    b.vx = dx / d * .7; b.vy = dy / d * .7;
  }));
  requestAnimationFrame(separate);
})();

/* Dot tooltips */
document.querySelectorAll('#dots a').forEach(a => a.dataset.label = a.hash.slice(1));

sync();

/* Little bird chasing the cursor (or your finger) */
const bird = document.getElementById('bird');
let goalX = innerWidth * .8, goalY = 120, birdX = goalX, birdY = goalY, facing = 1;
function aim(e) { goalX = e.clientX; goalY = e.clientY; }
addEventListener('pointermove', aim, { passive: true });
addEventListener('pointerdown', aim, { passive: true });
addEventListener('touchmove', e => aim(e.touches[0]), { passive: true });
(function fly(time = 0) {
  const dx = goalX - birdX, dy = goalY - birdY, ease = calm ? 1 : .07;
  birdX += dx * ease;
  birdY += dy * ease;
  if (Math.abs(dx) > 4) facing = Math.sign(dx);
  const hover = calm ? 0 : Math.sin(time / 180) * 4;
  const tilt = Math.max(-25, Math.min(25, dy * .15));
  bird.style.transform = `translate(${birdX}px, ${birdY + hover}px) scaleX(${facing}) rotate(${tilt}deg)`;
  requestAnimationFrame(fly);
})();
