// The garden film: one video for wide frames, one for phones. Nothing downloads until play is pressed;
// a loading screen shows whenever the internet has not kept up. Clicking the film pauses it.
const WORDS = [[6.4, 9.6], [9.9, 15.9], [16.2, 21.5]]; // seconds at which each sentence comes and goes
export function startFilm(film) {
  const v = film.querySelector('video'), box = film.querySelector('.film__box'), btn = film.querySelector('.film__play');
  const words = [...film.querySelectorAll('.film__words p')], file = `/home/film/garden-${box.offsetWidth < box.offsetHeight ? 'm' : 'd'}`;
  const is = (name, on) => box.classList.toggle(name, on);
  let rest = 0;
  is('tall', file.endsWith('m')); film.querySelector('.film__now').hidden = false;
  v.controls = false; v.poster = `${file}.webp`; btn.hidden = false;
  v.src = `${file}.mp4`;
  // the smaller file, where the computer plays it smoothly. Asked in the background: canPlayType can freeze the page for seconds
  const [width, height] = file.endsWith('m') ? [810, 1080] : [1920, 1080];
  navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.08M.08"', width, height, bitrate: 3e6, framerate: 24 } })
    .then((d) => { if (d.supported && d.smooth && v.paused && !v.currentTime) v.src = `${file}-av1.mp4`; }, () => {});
  const label = () => { is('playing', !v.paused); btn.setAttribute('aria-label', v.paused ? (v.ended ? 'Watch the film again' : 'Play the film') : 'Pause the film'); };
  const tick = () => {
    const t = v.currentTime;
    box.style.setProperty('--at', v.duration ? t / v.duration : 0);
    words.forEach((w, n) => w.classList.toggle('on', t >= WORDS[n][0] && t < WORDS[n][1]));
    if (!v.paused) requestAnimationFrame(tick);
  };
  v.addEventListener('play', () => { label(); is('begun', true); requestAnimationFrame(tick); });
  v.addEventListener('playing', () => is('wait', false));
  v.addEventListener('waiting', () => is('wait', !v.ended));
  v.addEventListener('pause', () => { label(); is('wait', false); });
  v.addEventListener('ended', label);
  v.addEventListener('progress', () => { const b = v.buffered; if (v.duration && b.length) box.style.setProperty('--got', b.end(b.length - 1) / v.duration); });
  btn.addEventListener('click', () => { if (!v.paused) return v.pause(); is('wait', v.readyState < 3); v.play().catch(() => { is('wait', false); label(); }); });
  // while it plays, moving the mouse shows the pause sign for a moment
  btn.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; is('moved', true); clearTimeout(rest); rest = setTimeout(() => is('moved', false), 1400); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }).observe(box);
}
