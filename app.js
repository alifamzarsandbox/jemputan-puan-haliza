import { event, presentation } from './config.js';
import { safeMapsUrl, calendarReady, createCalendar, presentationState, localAsset } from './lib.js';

const $ = id => document.getElementById(id);
const shell = $('invitation');
const scenes = ['cover', 'inside', 'programme', 'closing'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scene = 'cover';
let introTimer, controlsTimer, toastTimer;
let isPresentation = false, paused = false, elapsed = 0, origin = 0, animationFrame = 0;
let audio = null;

for (const element of document.querySelectorAll('[data-bind]')) {
  element.textContent = event[element.dataset.bind] ?? '';
}
document.title = `${event.title} ${event.honouree} | ${event.tagline}`;

for (const entry of event.programme?.entries ?? []) {
  const li = document.createElement('li');
  const time = document.createElement('span');
  time.className = 'programme-time';
  time.textContent = entry.time;
  const copy = document.createElement('div');
  copy.className = 'programme-copy';
  const title = document.createElement('h3');
  title.textContent = entry.title;
  const description = document.createElement('p');
  description.textContent = entry.description;
  copy.append(title, description);
  li.append(time, copy);
  $('programme-list').append(li);
}
$('example-note').hidden = !event.programme?.isExample;
$('show-programme').hidden = !event.programme?.entries?.length;
if (!event.programme?.entries?.length) {
  const message = document.createElement('li');
  message.className = 'programme-empty';
  message.textContent = 'Atur cara akan dimaklumkan.';
  $('programme-list').append(message);
}

function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
}

function finishIntro(skip = false) {
  clearTimeout(introTimer);
  shell.classList.add('intro-complete');
  if (skip) shell.classList.add('skip-animation');
}
introTimer = setTimeout(() => finishIntro(), reducedMotion.matches ? 0 : 5300);
$('skip-intro').addEventListener('click', () => {
  finishIntro(true);
  $('open-invitation').focus({ preventScroll: true });
});

function showScene(next, { focus = true, open = false } = {}) {
  if (next === scene) return;
  shell.classList.remove('opening');
  for (const id of scenes) {
    const selected = id === next;
    $(id).hidden = !selected;
    $(id).inert = !selected;
    $(id).classList.toggle('active', selected);
  }
  scene = next;
  shell.dataset.scene = next;
  if (isPresentation) fitPresentation();
  $('show-programme').setAttribute('aria-expanded', String(next === 'programme'));
  if (open && !reducedMotion.matches) {
    shell.classList.add('opening');
  }
  if (focus && !isPresentation) {
    const target = { cover: 'open-invitation', inside: 'inside-title', programme: 'programme-title', closing: 'closing-title' }[next];
    $(target).focus({ preventScroll: true });
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}
shell.addEventListener('animationend', e => {
  if (e.animationName === 'open-right') shell.classList.remove('opening');
});

function openInvitation() {
  finishIntro(true);
  showScene('inside', { open: true });
}
$('open-invitation').addEventListener('click', openInvitation);
$('show-programme').addEventListener('click', () => showScene('programme'));
$('back-invitation').addEventListener('click', () => {
  showScene('inside', { focus: false });
  $('show-programme').focus({ preventScroll: true });
});
$('back-cover').addEventListener('click', () => showScene('cover'));

const mapUrl = safeMapsUrl(event.mapsUrl);
if (mapUrl) {
  $('maps-link').href = mapUrl;
  $('maps-link').hidden = false;
}
if (calendarReady(event)) $('save-date').hidden = false;
$('save-date').addEventListener('click', () => {
  try {
    const url = URL.createObjectURL(new Blob([createCalendar(event)], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.title}-${event.honouree}`.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast('Fail kalendar telah disediakan. Buka fail untuk menyimpan tarikh.');
  } catch { toast('Tarikh majlis belum tersedia.'); }
});

function optionalImage(id, source, alt) {
  const src = localAsset(source, document.baseURI);
  if (!src) return;
  const img = $(id);
  img.alt = alt;
  img.addEventListener('load', () => { img.hidden = false; fitPresentation(); }, { once: true });
  img.addEventListener('error', () => { img.hidden = true; }, { once: true });
  img.src = src;
}
optionalImage('school-logo', event.schoolLogo, event.schoolLogoAlt);
optionalImage('portrait', event.portrait, event.honouree);

function updateMusic() {
  const playing = audio && !audio.paused;
  $('music-toggle').setAttribute('aria-pressed', String(Boolean(playing)));
  $('music-label').textContent = playing ? 'Hentikan muzik' : 'Mainkan muzik';
}
async function playMusic(silent = false) {
  if (!audio) return;
  try { await audio.play(); } catch {
    if (!silent) toast('Muzik tidak dapat dimainkan. Sila semak fail audio.');
  }
  updateMusic();
}
async function prepareMusic() {
  const source = localAsset(event.music?.src, document.baseURI);
  if (!event.music?.enabled || !source) return;
  try {
    const response = await fetch(source, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/')) return;
    audio = new Audio(source);
    audio.loop = true;
    audio.preload = 'none';
    const volume = Number(event.music.volume);
    audio.volume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.3;
    audio.addEventListener('pause', updateMusic);
    audio.addEventListener('play', updateMusic);
    audio.addEventListener('error', () => {
      audio.pause();
      $('music-toggle').hidden = true;
      $('footer-note').hidden = false;
    });
    $('music-toggle').hidden = false;
    $('footer-note').hidden = true;
    if (isPresentation) playMusic(true);
  } catch { /* Optional audio never prevents viewing the invitation. */ }
}
$('music-toggle').addEventListener('click', () => {
  if (audio?.paused) playMusic();
  else audio?.pause();
});
prepareMusic();

function revealControls() {
  if (!isPresentation) return;
  clearTimeout(controlsTimer);
  shell.classList.add('controls-visible');
  controlsTimer = setTimeout(() => shell.classList.remove('controls-visible'), 2600);
}
function fitPresentation() {
  if (!isPresentation) return;
  const available = $('main').clientHeight;
  const content = $(scene).offsetHeight;
  shell.style.setProperty('--presentation-scale', Math.min(1, available / Math.max(content, 1)));
}
window.addEventListener('resize', fitPresentation, { passive: true });
document.fonts.ready.then(fitPresentation);
function renderPresentation(time) {
  const next = presentationState(time, presentation);
  const opening = scene === 'cover' && next === 'inside';
  showScene(next, { focus: false, open: opening });
  shell.classList.toggle('focus-details', time >= presentation.detailsAt && time < presentation.programmeAt);
  $('presentation-progress').firstElementChild.style.transform = `scaleX(${Math.min(time / presentation.endAt, 1)})`;
}
function tick(timestamp) {
  if (!isPresentation || paused) return;
  elapsed = Math.min(timestamp - origin, presentation.endAt);
  renderPresentation(elapsed);
  if (elapsed < presentation.endAt) {
    animationFrame = requestAnimationFrame(tick);
  } else {
    shell.classList.add('presentation-ended');
    $('pause-presentation').hidden = true;
    audio?.pause();
    $('status').textContent = 'Persembahan selesai. Pilih Ulang untuk memainkan semula.';
  }
}
function startPresentation() {
  cancelAnimationFrame(animationFrame);
  clearTimeout(introTimer);
  isPresentation = true;
  paused = false;
  elapsed = 0;
  shell.classList.remove('opening', 'intro-complete', 'skip-animation', 'presentation-ended', 'focus-details');
  shell.classList.add('presentation');
  $('presentation-controls').hidden = false;
  $('presentation-progress').hidden = false;
  $('pause-presentation').hidden = false;
  $('pause-presentation').textContent = 'Jeda';
  showScene('cover', { focus: false });
  fitPresentation();
  // Explicitly replay entrance animations without scroll-dependent state.
  for (const animation of shell.getAnimations({ subtree: true })) {
    if (animation.animationName && !animation.animationName.startsWith('sound-')) {
      animation.currentTime = 0;
      animation.play();
    }
  }
  const url = new URL(location.href);
  url.searchParams.set('mode', 'presentation');
  history.replaceState(null, '', url);
  origin = performance.now();
  animationFrame = requestAnimationFrame(tick);
  $('main').focus({ preventScroll: true });
  $('status').textContent = 'Persembahan bermula. Tekan ruang untuk jeda, R untuk ulang atau Escape untuk keluar.';
  revealControls();
  if (audio) { audio.currentTime = 0; playMusic(true); }
}
function pausePresentation() {
  if (!isPresentation || elapsed >= presentation.endAt) return;
  paused = !paused;
  $('pause-presentation').textContent = paused ? 'Sambung' : 'Jeda';
  if (paused) {
    cancelAnimationFrame(animationFrame);
    for (const animation of shell.getAnimations({ subtree: true })) animation.pause();
    audio?.pause();
  } else {
    origin = performance.now() - elapsed;
    for (const animation of shell.getAnimations({ subtree: true })) if (animation.playState === 'paused') animation.play();
    animationFrame = requestAnimationFrame(tick);
    playMusic(true);
  }
  revealControls();
}
function exitPresentation() {
  isPresentation = false;
  paused = false;
  cancelAnimationFrame(animationFrame);
  for (const animation of shell.getAnimations({ subtree: true })) {
    if (animation.playState !== 'paused') continue;
    if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
    else animation.play();
  }
  shell.classList.remove('presentation', 'presentation-ended', 'focus-details', 'controls-visible');
  $('presentation-controls').hidden = true;
  $('presentation-progress').hidden = true;
  const url = new URL(location.href);
  url.searchParams.delete('mode');
  history.replaceState(null, '', url);
  finishIntro(true);
  showScene('inside');
  $('inside-title').focus({ preventScroll: true });
  $('status').textContent = 'Kembali ke jemputan interaktif.';
}
$('start-presentation').addEventListener('click', startPresentation);
$('restart-presentation').addEventListener('click', startPresentation);
$('pause-presentation').addEventListener('click', pausePresentation);
$('exit-presentation').addEventListener('click', exitPresentation);
document.addEventListener('pointermove', revealControls, { passive: true });
document.addEventListener('pointerdown', revealControls, { passive: true });
document.addEventListener('keydown', e => {
  if (isPresentation) {
    revealControls();
    if (e.key === 'Escape') exitPresentation();
    if (e.key.toLowerCase() === 'r') startPresentation();
    if (e.code === 'Space' && !['BUTTON', 'A'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      pausePresentation();
    }
  } else if (e.key === 'Escape' && scene === 'programme') {
    showScene('inside', { focus: false });
    $('show-programme').focus({ preventScroll: true });
  }
});
if (new URLSearchParams(location.search).get('mode') === 'presentation') startPresentation();

// Capture tools can use exact timestamps. This does not render or export a video.
window.invitationPresentation = Object.freeze({
  duration: presentation.endAt,
  restart: startPresentation,
  seek(milliseconds) {
    if (!isPresentation) startPresentation();
    cancelAnimationFrame(animationFrame);
    paused = true;
    elapsed = Math.min(presentation.endAt, Math.max(0, Number(milliseconds) || 0));
    shell.classList.remove('opening');
    finishIntro(true);
    renderPresentation(elapsed);
    for (const animation of shell.getAnimations({ subtree: true })) {
      if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
      else { animation.pause(); animation.currentTime = elapsed; }
    }
    if (audio) audio.pause();
    shell.classList.toggle('presentation-ended', elapsed >= presentation.endAt);
    $('pause-presentation').hidden = elapsed >= presentation.endAt;
    $('pause-presentation').textContent = 'Sambung';
    return { scene, milliseconds: elapsed };
  },
});
