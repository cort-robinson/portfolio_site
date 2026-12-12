const root = document.documentElement;
const theme = document.querySelector('.theme');

function applyTheme(mode) {
  root.dataset.theme = mode;
  theme.setAttribute('aria-label', mode === 'dark' ? 'Use light theme' : 'Use dark theme');
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(root).getPropertyValue('--paper').trim();
}

applyTheme(root.dataset.theme);
theme.hidden = false;
theme.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem('cort-theme', root.dataset.theme);
  } catch { /* The switch still works for this visit. */ }
});

// Keep preview and local visits out of the existing production analytics property.
if (['cort.dev', 'www.cort.dev'].includes(location.hostname)) {
  const tag = document.createElement('script');
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-DF6HL775KS';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-DF6HL775KS');
  document.head.append(tag);
}

// Each bar is the relative loudness of one slice of the finished track.
const tracks = [
  { title: 'After Hours', file: 'after-hours', duration: 26.4 },
  { title: 'Turnpike', file: 'turnpike', duration: 23 },
  { title: 'Blue Hour', file: 'blue-hour', duration: 29.3 }
];
const waveforms = {
  "after-hours": [41, 18, 12, 19, 15, 32, 13, 11, 41, 18, 10, 33, 21, 30, 15, 13, 41, 18, 12, 19, 17, 27, 13, 16, 38, 18, 8, 34, 26, 28, 13, 18, 38, 17, 9, 20, 21, 28, 12, 23, 36, 15, 8, 33, 27, 24, 13, 24, 37, 17, 7, 20, 22, 22, 12, 20, 36, 16, 7, 35, 31, 22, 11, 5, 4, 4, 4, 4, 4, 4, 4, 4],
  "turnpike": [42, 18, 14, 21, 23, 30, 14, 27, 35, 18, 11, 35, 29, 22, 10, 30, 30, 15, 13, 25, 32, 19, 12, 36, 26, 17, 15, 35, 33, 19, 8, 39, 23, 13, 15, 22, 32, 15, 10, 42, 19, 10, 33, 19, 33, 14, 15, 38, 17, 11, 21, 26, 29, 13, 27, 34, 16, 12, 35, 31, 23, 10, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  "blue-hour": [36, 16, 13, 18, 16, 34, 12, 5, 39, 16, 11, 28, 20, 31, 13, 5, 37, 18, 13, 17, 19, 30, 12, 8, 38, 18, 12, 24, 25, 31, 15, 5, 33, 21, 10, 12, 21, 33, 13, 9, 36, 20, 10, 11, 32, 31, 14, 6, 33, 24, 11, 8, 23, 29, 15, 10, 33, 25, 10, 9, 33, 30, 18, 7, 4, 4, 4, 4, 4, 4, 4, 4]
};
const audio = document.querySelector('audio');
const player = document.querySelector('.player');
const play = document.querySelector('#play');
const trackName = document.querySelector('#song');
const time = document.querySelector('#time');
const seek = document.querySelector('.timeline input');
const wave = document.querySelector('.wave');
const error = document.querySelector('.error');
let current = 0;

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function progress() {
  const duration = audio.duration || tracks[current].duration;
  seek.max = duration;
  seek.value = audio.currentTime;
  time.textContent = clock(audio.currentTime) + ' / ' + clock(duration);
  seek.setAttribute('aria-valuetext', clock(audio.currentTime) + ' of ' + clock(duration));
  const position = audio.currentTime / duration;
  for (const [index, bar] of Array.from(wave.children).entries()) {
    bar.classList.toggle('elapsed', index / wave.childElementCount < position);
  }
}

function drawTrack() {
  const track = tracks[current];
  trackName.textContent = track.title;
  const bars = waveforms[track.file].map(level => {
    const bar = document.createElement('i');
    bar.style.height = (level * 2) + '%';
    return bar;
  });
  wave.replaceChildren(...bars);
  progress();
}

function transport() {
  player.closest('.deck').classList.toggle('playing', !audio.paused);
  play.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
}

function failed() {
  error.textContent = 'Track unavailable. Try another track or press play to retry.';
  transport();
}

async function start() {
  error.textContent = '';
  if (audio.error) audio.load();
  try {
    await audio.play();
  } catch (exception) {
    if (exception.name !== 'AbortError') failed();
  }
}

function changeTrack(delta) {
  const playing = !audio.paused;
  current = (current + delta + tracks.length) % tracks.length;
  error.textContent = '';
  audio.src = 'assets/audio/' + tracks[current].file + '.mp3';
  drawTrack();
  if (playing) start();
}

play.addEventListener('click', () => audio.paused ? start() : audio.pause());
document.querySelector('#next').addEventListener('click', () => changeTrack(1));
document.querySelector('#previous').addEventListener('click', () => changeTrack(-1));
seek.addEventListener('input', () => {
  audio.currentTime = Number(seek.value);
  progress();
});
audio.addEventListener('timeupdate', progress);
audio.addEventListener('loadedmetadata', progress);
audio.addEventListener('play', transport);
audio.addEventListener('pause', transport);
audio.addEventListener('error', failed);
drawTrack();
audio.hidden = true;
audio.preload = 'metadata';
player.hidden = false;
