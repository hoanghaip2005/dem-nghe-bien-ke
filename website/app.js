const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let still = false;
const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Menu
const menu = $('#menu'), nav = $('#nav');
const openNav = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); root.classList.toggle('nav-open', on); };
$$('#nav a').forEach((a, i) => a.style.setProperty('--i', i));
menu.onclick = () => openNav(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) openNav(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { openNav(false); menu.focus(); } });

// Nhạc nền nhỏ. Trình duyệt chặn tự phát, nên nếu bị chặn thì bắt đầu ở lần chạm, bấm hoặc gõ phím đầu tiên.
const track = $('#track'), LOUD = .16;
let begun = false;
async function music() {
  if (begun) return;
  try {
    track.volume = 0; await track.play();
    if (begun) return;
    begun = true;
    ['pointerup', 'keydown', 'click'].forEach(n => removeEventListener(n, music));
    const up = setInterval(() => { track.volume = Math.min(LOUD, track.volume + .005); if (track.volume >= LOUD) clearInterval(up); }, 80);
  } catch {}
}
['pointerup', 'keydown', 'click'].forEach(n => addEventListener(n, music));
music();
document.addEventListener('visibilitychange', () => { if (begun) document.hidden ? track.pause() : track.play().catch(() => {}); });

// Tranh địa danh: chạm để lật
const cards = $$('.card'), rope = $('#rope');
cards.forEach(c => c.onclick = () => {
  const on = c.getAttribute('aria-expanded') !== 'true';
  cards.forEach(x => x.setAttribute('aria-expanded', x === c && on));
});

// Tiêu đề hiện từng chữ, ảnh mở dần
$$('h2[data-rise]').forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  h.replaceChildren(...words.flatMap((w, i) => {
    const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w;
    return i ? [' ', s] : [s];
  }));
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -10%'});
$$('[data-rise],.table figure,.pics figure').forEach(e => io.observe(e));
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $('.flag').classList.add('in'); o.disconnect(); } }, {rootMargin: '0px 0px -25%'}).observe($('.flag'));
// Tải sẵn ảnh phía dưới để cuộn nhanh không gặp khung trống
addEventListener('load', () => setTimeout(() => $$('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), 1500));

// Hoạt động ngoài trời: rê chuột, chạm hoặc Tab tới tấm nào thì tấm đó mở rộng
const fold = $('.fold'), leaves = $$('.leaf');
function openLeaf(leaf) {
  leaves.forEach(l => { const on = l === leaf; l.classList.toggle('on', on); l.querySelector('button').setAttribute('aria-expanded', on); });
}
leaves.forEach(l => {
  const b = l.querySelector('button');
  l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') openLeaf(l); });
  b.addEventListener('click', () => openLeaf(l));
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) openLeaf(l); });
});
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fold.classList.add('seen'); o.disconnect(); } }, {threshold: .15}).observe(fold);

// Bản đồ: vẽ đường từ Tuy Hòa tới điểm đã chọn
const car = $('#xe'), gmap = $('#gmap');
let route = null, drive = 0;
function go(id) {
  $$('[data-go]').forEach(b => {
    const on = b.dataset.go === id;
    b.classList.toggle('on', on); if (!b.classList.contains('pin')) b.setAttribute('aria-pressed', on);
  });
  $$('.route').forEach(r => r.classList.remove('go'));
  route = $('#r-' + id); route.getBoundingClientRect(); route.classList.add('go');
  const name = $(`.places [data-go=${id}] b`).textContent;
  gmap.querySelector('span').textContent = name;
  gmap.href = 'https://www.google.com/maps/dir/?api=1&origin=Tuy+H%C3%B2a&destination=' + encodeURIComponent(name + ' Phú Yên');
  drive = still ? -1e9 : performance.now(); kick();
}
$$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

// Hỏi đáp: mở và đóng mượt
$$('details').forEach(d => {
  const ans = d.querySelector('.ans'); let run = null;
  d.querySelector('summary').onclick = e => {
    if (still) return;
    e.preventDefault();
    const opening = !d.open || d.classList.contains('closing'), from = d.open ? ans.offsetHeight : 0;
    run && run.cancel(); d.open = true; d.classList.toggle('closing', !opening);
    run = ans.animate([{height: from + 'px', opacity: from ? 1 : 0}, {height: (opening ? ans.scrollHeight : 0) + 'px', opacity: opening ? 1 : 0}], {duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)'});
    run.onfinish = () => { if (!opening) d.open = false; d.classList.remove('closing'); run = null; };
  };
});

// Cuộn
const dawn = $('.dawn'), stick = $('.stick'), night = $('.shot'), seen = new Map();
const watch = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target, e.isIntersecting)); kick(); });
const map = $('.map');
[rope, map].forEach(e => watch.observe(e));
let swing = 0, lastY = scrollY;
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); go('baimon'); } }, {threshold: .35}).observe(map);
function onScroll() {
  let r = dawn.getBoundingClientRect(); const vh = innerHeight, len = r.height - vh;
  stick.style.setProperty('--p', (still ? 1 : clamp((-r.top + vh * .35) / (len * .8 + vh * .35))).toFixed(4));
  r = night.getBoundingClientRect(); night.style.setProperty('--d', still ? 0 : clamp((vh - r.top) / (vh + r.height)).toFixed(4));
  swing = clamp(swing + clamp((scrollY - lastY) * .02, -3, 3), -4.5, 4.5); lastY = scrollY;
}
addEventListener('scroll', () => { onScroll(); kick(); }, {passive: true});
addEventListener('resize', () => { onScroll(); kick(); });

const hangs = $$('#rope li');
let raf = 0;
function kick() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0;
  const t = now / 1000;
  let driving = false;
  if (route) {
    const k = clamp((now - drive) / 2200), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, len = route.getTotalLength(), p = route.getPointAtLength(len * e);
    car.setAttribute('cx', p.x); car.setAttribute('cy', p.y); route.style.strokeDashoffset = 1 - e; driving = k < 1;
  }
  if (still) { hangs.forEach(h => h.style.removeProperty('--lac')); return; }
  if (seen.get(rope)) {
    swing *= .985;
    hangs.forEach((h, i) => h.style.setProperty('--lac', (Math.sin(t * 1.15 + i * 1.7) * 1.1 + swing * Math.sin(t * 2.7 + i * .5)).toFixed(3)));
  }
  if (seen.get(rope) || driving) kick();
}

// Máy đặt giảm chuyển động thì trang đứng yên
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function setStill(on) { still = on; root.classList.toggle('still', on); Bien.still = on; onScroll(); kick(); }
reduce.onchange = () => setStill(reduce.matches);
setStill(reduce.matches);
