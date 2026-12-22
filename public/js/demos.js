// Working pieces of the two released projects.
'use strict';

{
  // From Narrio's SleepTimer.kt: three peaks past 2.2 g within 1.2 seconds count as one deliberate shake.
  class ShakeDetector {
    peaks = [];
    above = false;
    quietUntil = 0;

    sample(x, y, z, time) {
      const g = Math.hypot(x, y, z) / 9.80665;
      const rising = g > 2.2 && !this.above;
      this.above = g > 2.2 * .8 && (this.above || g > 2.2);
      if (!rising || time < this.quietUntil) return false;
      this.peaks = this.peaks.filter(peak => time - peak <= 1200);
      this.peaks.push(time);
      if (this.peaks.length < 3) return false;
      this.peaks = [];
      this.quietUntil = time + 2500;
      return true;
    }
  }

  const start = 25_000;
  const fade = 12_000;
  const minute = 60_000;
  const demo = document.querySelector('#narrio .demo');
  const phone = demo.querySelector('.phone');
  const hint = demo.querySelector('.hint');
  const clockFace = demo.querySelector('.clock');
  const ask = demo.querySelector('.ask');
  const night = demo.querySelector('.night');
  const button = demo.querySelector('#shake');
  const motion = demo.querySelector('#motion');
  const withSensor = 'The timer is about to run out. Shake your phone, or drag this one.';
  let invitation = hint.textContent;
  let left, extended, pausedAt, dragged, sensed;
  let grab = null;
  let shakeUntil = 0;
  let lastFrame = 0;
  const at = { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 };

  function reset() {
    left = start;
    extended = false;
    pausedAt = shakeUntil = 0;
    Object.assign(at, { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 });
    dragged = new ShakeDetector();
    sensed = new ShakeDetector();
    phone.classList.remove('extended');
    if (hint.textContent !== invitation) hint.textContent = invitation;
    button.textContent = 'Shake it for me';
  }

  function extend() {
    if (left <= 0 || left > minute) return;
    left += 15 * minute;
    extended = true;
    phone.classList.add('extended');
    hint.textContent = 'You’re still awake, so the book keeps going for 15 more minutes.';
    button.textContent = 'Start over';
  }

  phone.addEventListener('pointerdown', event => {
    grab = { x: event.clientX - at.x, y: event.clientY - at.y };
    phone.setPointerCapture(event.pointerId);
  });
  phone.addEventListener('pointermove', event => {
    if (!grab) return;
    at.toX = Math.max(-90, Math.min(90, event.clientX - grab.x));
    at.toY = Math.max(-40, Math.min(40, event.clientY - grab.y));
  });
  for (const type of ['pointerup', 'pointercancel']) {
    phone.addEventListener(type, () => {
      grab = null;
      at.toX = at.toY = 0;
    });
  }

  button.addEventListener('click', () => {
    if (extended) return reset();
    if (left <= 0) reset();
    if (reduced.matches) extend();
    else shakeUntil = performance.now() + 1500;
  });

  function feel(event) {
    const g = event.accelerationIncludingGravity;
    if (g?.x == null) return;
    if (invitation !== withSensor) {
      if (hint.textContent === invitation) hint.textContent = withSensor;
      invitation = withSensor;
      motion.hidden = true;
    }
    // Like the app, only listen while the timer is showing and in its last minute.
    if (performance.now() - lastFrame > 250 || left > minute) return;
    if (sensed.sample(g.x, g.y, g.z, event.timeStamp)) extend();
  }

  if (window.DeviceMotionEvent && matchMedia('(pointer: coarse)').matches) {
    window.addEventListener('devicemotion', feel);
    // iPhones report nothing until the visitor agrees. The first reading hides the button elsewhere.
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      motion.hidden = false;
      motion.addEventListener('click', async () => {
        motion.hidden = true;
        if (await DeviceMotionEvent.requestPermission().catch(() => 'denied') !== 'granted') return;
        window.removeEventListener('devicemotion', feel);
        window.addEventListener('devicemotion', feel);
      });
    }
  }

  whileVisible(phone, (now, elapsed) => {
    lastFrame = now;
    // A fixed 4 ms step, like an accelerometer, so dropped frames can't weaken a shake.
    const steps = Math.max(1, Math.round(elapsed / .004));
    const dt = elapsed / steps;
    for (let i = 1; i <= steps; i++) {
      const time = now - (steps - i) * dt * 1000;
      if (time < shakeUntil) {
        at.toX = Math.sin(time / 42) * 60;
      } else if (shakeUntil) {
        shakeUntil = at.toX = 0;
      }
      const ax = (at.toX - at.x) * 1300 - at.vx * 44;
      const ay = (at.toY - at.y) * 1300 - at.vy * 44;
      at.vx += ax * dt;
      at.vy += ay * dt;
      at.x += at.vx * dt;
      at.y += at.vy * dt;
      // Pixels to m/s². A pointer travels less than a hand does, so this is generous.
      if (dragged.sample(ax * .00075, ay * .00075, 9.80665, time)) extend();
    }
    const tilt = Math.max(-13, Math.min(13, at.vx * .008));
    phone.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;

    left = Math.max(0, left - elapsed * 1000);
    clockFace.textContent = left ? clock(Math.ceil(left / 1000)) : 'Paused';
    ask.textContent = extended ? '15 minutes added' : left ? 'Shake to keep listening' : 'Good night';
    // The narration fades on this curve in the app. Here the screen does.
    night.style.opacity = (.74 * (1 - Math.min(1, left / fade) ** 2)).toFixed(2);
    if (!left) {
      pausedAt ||= now;
      if (now - pausedAt > 4000) reset();
    }
  });

  reset();
  hint.hidden = button.hidden = false;
}

{
  // From Vybatron's enqueue.js: listeners take turns, and whoever is playing now goes last.
  function fairOrder(songs, playing) {
    const turns = new Map();
    for (const song of songs) {
      const by = song.dataset.by;
      if (!turns.has(by)) turns.set(by, []);
      turns.get(by).push(song);
    }
    const order = [...turns.keys()].filter(by => by !== playing);
    if (turns.has(playing)) order.push(playing);
    const result = [];
    while (result.length < songs.length) {
      for (const by of order) {
        const song = turns.get(by).shift();
        if (song) result.push(song);
      }
    }
    return result;
  }

  const demo = document.querySelector('#vybatron .demo');
  const queue = demo.querySelector('.queue');
  const toggle = demo.querySelector('#fair');
  const verdict = demo.querySelector('.verdict');
  const added = [...queue.children];

  toggle.addEventListener('click', () => {
    const fair = toggle.getAttribute('aria-checked') !== 'true';
    const order = fair ? fairOrder(added, 'Sam') : added;
    const before = new Map(added.map(song => [song, song.offsetTop]));
    toggle.setAttribute('aria-checked', fair);
    queue.append(...order);
    verdict.textContent = fair ? 'You’re 2nd in line.' : 'You’re 8th in line.';
    if (reduced.matches) return;
    for (const song of added) {
      const moved = before.get(song) - song.offsetTop;
      if (moved) song.animate({ transform: [`translateY(${moved}px)`, 'none'] }, { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
  });
  demo.querySelector('.hint').hidden = toggle.hidden = false;
}
