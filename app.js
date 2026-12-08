
const body = document.body;
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('primaryNav');
const navLinks = [...nav.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main section[id]')];
const reveals = [...document.querySelectorAll('[data-reveal]')];
const soundBtn = document.getElementById('sound');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    body.classList.remove('nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + id));
    }
  });
}, { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 });

sections.forEach(section => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

reveals.forEach(el => revealObserver.observe(el));

let ctx, osc, gain;
async function toggleAudio() {
  if (ctx) {
    try { await ctx.close(); } catch {}
    ctx = null; osc = null; gain = null;
    soundBtn.textContent = 'Audio: off';
    soundBtn.setAttribute('aria-pressed', 'false');
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  ctx = new AudioCtx();
  await ctx.resume();

  osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  gain = ctx.createGain();
  const low = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.value = 62;
  osc2.type = 'triangle';
  osc2.frequency.value = 124;
  low.gain.value = 0.015;
  gain.gain.value = 0.0;
  lfo.type = 'sine';
  lfo.frequency.value = 0.18;
  lfoGain.gain.value = 0.01;

  lfo.connect(lfoGain).connect(gain.gain);
  osc.connect(gain).connect(ctx.destination);
  osc2.connect(low).connect(ctx.destination);

  const t = ctx.currentTime;
  gain.gain.linearRampToValueAtTime(0.02, t + 1.5);

  osc.start();
  osc2.start();
  lfo.start();

  soundBtn.textContent = 'Audio: on';
  soundBtn.setAttribute('aria-pressed', 'true');
}

soundBtn?.addEventListener('click', toggleAudio);
