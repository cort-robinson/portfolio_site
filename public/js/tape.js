// The Side projects cassette. Side A lists what is released, side B what isn't.
// It is a signed distance field drawn by one fragment shader, so there is no model or library to load.
'use strict';
{
  const work = document.querySelector('.work');
  const stage = work.querySelector('.stage');
  const photo = stage.querySelector('img');
  const canvas = stage.querySelector('canvas');
  const flip = work.querySelector('#flip');
  const sides = [work.querySelector('#side-a'), work.querySelector('#side-b')];
  // Turns the drawn tape over. Null while only the photo is showing.
  let turnOver = null;

  function show(b) {
    work.classList.toggle('flipped', b);
    sides[0].hidden = b;
    sides[1].hidden = !b;
    flip.textContent = b ? 'Flip to side A' : 'Flip to side B';
    if (!turnOver) photo.src = 'assets/img/' + (b ? 'side-b' : 'cassette') + '.webp';
  }

  const vertex = `#version 300 es
  in vec2 corner;
  void main() { gl_Position = vec4(corner, 0., 1.); }`;

  const fragment = `#version 300 es
  precision highp float;
  out vec4 color;
  uniform vec2 size;
  uniform mat3 turn;
  uniform float spin, zoom;
  uniform vec3 rim;
  uniform sampler2D labels;
  bool hub;

  float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
  // Gives a flat outline a thickness of h either side and rounds its edges by r.
  float extrude(float d, float z, float h, float r) { vec2 w = vec2(d, abs(z) - h) + r; return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - r; }

  float shape(vec3 p) {
    float across = abs(p.x);
    vec2 q = vec2(p.x - (p.x < 0. ? -.42 : .42), p.y - .04);
    float holes = length(q) - .128;
    holes = min(holes, length(vec2(across - .27, p.y + .535)) - .034);
    holes = min(holes, box(vec2(across - .46, p.y + .525), vec2(.022)) - .022);
    float shell = extrude(max(box(p.xy, vec2(.94, .58)) - .06, -holes), p.z, .088, .03);
    float ridge = max(max((across - (.75 - (p.y + .64) * .28)) * .96, p.y + .405), -(p.y + .632));
    shell = min(shell, extrude(max(ridge, -holes), p.z, .116, .022));

    // Far from the reels, a distance to their rim is enough.
    hub = false;
    float r = length(q);
    if (r > .2) return min(shell, r - .121);

    float c = cos(spin), s = sin(spin);
    q = mat2(c, -s, s, c) * q;
    float sixth = 6.2831853 / 6.;
    float a = mod(atan(q.y, q.x) + sixth * .5, sixth) - sixth * .5;
    float tooth = box(vec2(cos(a), sin(a)) * r - vec2(.084, 0.), vec2(.018, .011));
    float wheel = extrude(min(abs(r - .106) - .015, tooth), p.z, .062, .006);
    hub = wheel < shell;
    return min(shell, wheel);
  }

  // Measured across about a pixel, so thin edges shine evenly instead of sparkling.
  vec3 normal(vec3 p, float pixel) {
    vec2 e = vec2(1., -1.) * max(.0018, pixel * .6);
    return normalize(e.xyy * shape(p + e.xyy) + e.yyx * shape(p + e.yyx) + e.yxy * shape(p + e.yxy) + e.xxx * shape(p + e.xxx));
  }

  // What the plastic reflects: a softbox up and to the left, a colored strip on the right, a low fill.
  vec3 studio(vec3 r) {
    vec3 c = mix(vec3(.012), vec3(.075, .07, .066), smoothstep(-.6, 1., r.y));
    c += vec3(1.5, 1.42, 1.32) * (1. - smoothstep(.22, .42, abs(r.x + .38))) * (1. - smoothstep(.12, .30, abs(r.y - .56))) * step(0., r.z);
    c += rim * 1.5 * (1. - smoothstep(.04, .16, abs(r.x - .80))) * (1. - smoothstep(.3, .75, abs(r.y - .05)));
    return c + vec3(.5, .48, .46) * (1. - smoothstep(.02, .10, abs(r.y + .62))) * (1. - smoothstep(.2, .8, abs(r.x)));
  }

  vec3 linear(vec3 c) { return pow(c, vec3(2.2)); }

  void main() {
    // Turning the camera and lights the other way is the same as turning the tape.
    vec2 uv = (gl_FragCoord.xy * 2. - size) / size.y;
    vec3 eye = vec3(0., 0., 5.2) * turn, ray = normalize(vec3(uv / zoom, -3.6)) * turn;
    vec3 inv = 1. / ray, reach = abs(inv) * vec3(1.02, .66, .13), enter = -inv * eye - reach, leave = -inv * eye + reach;
    float t = max(max(enter.x, enter.y), enter.z), end = min(min(leave.x, leave.y), leave.z);
    color = vec4(0.);
    if (t > end) return;

    float d = 1., nearest = 1., nearestAt = t;
    vec3 p;
    for (int i = 0; i < 80; i++) {
      p = eye + ray * t;
      d = shape(p);
      if (d < nearest) { nearest = d; nearestAt = t; }
      if (d < .0006 || t > end) break;
      t += d * .92;
    }
    // Rays that only just miss are blended in, which smooths the outline.
    float cover = 1., pixel = 2. * nearestAt / (size.y * zoom * 3.6);
    if (d >= .0006 && t > end) {
      cover = clamp(1. - nearest / pixel, 0., 1.);
      if (cover <= 0.) return;
      p = eye + ray * nearestAt;
    }

    vec3 n = normal(p, pixel);
    shape(p);
    vec3 base = linear(vec3(.17, .16, .155));
    float gloss = 1., paper = 0., face = p.z > 0. ? 1. : -1.;
    if (hub) {
      base = linear(vec3(.93, .89, .80));
      gloss = .55;
    } else if (abs(n.z) > .6 && abs(p.z) < .1) {
      vec2 q = vec2(p.x * face, p.y);
      float cutout = box(q - vec2(0., .04), vec2(.42, .03)) - .165, label = box(q - vec2(0., .1), vec2(.83, .41)) - .03;
      if (box(q - vec2(0., .04), vec2(.205, .085)) - .015 < 0.) {
        // Wound tape behind the window.
        float left = length(q - vec2(-.42, .04)), right = length(q - vec2(.42, .04));
        float wound = left < .37 ? left : right < .285 ? right : 0.;
        base = wound > 0. ? linear(vec3(.30, .17, .10)) * (.8 + .35 * sin(wound * 620.)) : vec3(.006);
        gloss = 1.25;
      }
      float inside = min(-label, cutout);
      paper = clamp(inside / pixel + .5, 0., 1.);
      vec2 at = vec2((q.x + .86) / 1.72, (1. - (q.y + .34) / .88 + (face > 0. ? 0. : 1.)) * .5);
      base = mix(base, linear(texture(labels, at).rgb) * 1.45 * (.65 + .35 * smoothstep(0., .012, inside)), paper);
      gloss = mix(gloss, .35, paper);
      // A slight crown, so reflections travel across the face as it turns.
      n = normalize(n + vec3(p.xy * mix(vec2(.16, .26), vec2(.10, .16), paper), 0.));
      vec2 screw = vec2(abs(q.x) - .92, abs(q.y) - .565);
      if (length(screw) < .036) {
        vec2 slot = abs(mat2(.8, .6, -.6, .8) * screw);
        base = linear(vec3(.62, .60, .57)) * (min(slot.x, slot.y) < .0055 && length(screw) < .026 ? .08 : 1.);
        n = normalize(n + vec3(screw * face * sign(q) * 9., 0.));
      }
    }

    float open = 1.;
    for (int i = 1; i < 4; i++) {
      float h = .028 * float(i);
      open -= clamp(h - shape(p + n * h), 0., 1.) * 7. / float(i);
    }
    open = clamp(open, .25, 1.);
    vec3 N = turn * n, V = -(turn * ray);
    float fresnel = .045 + .42 * pow(1. - max(dot(N, V), 0.), 5.);
    vec3 c = base * (max(dot(N, normalize(vec3(-.45, .75, .85))), 0.) * 1.25 + .20 + .12 * N.y) * open;
    c += rim * base * mix(.6, .14, paper) * pow(max(dot(N, normalize(vec3(.95, .05, .25))), 0.), 1.5);
    vec3 seen = studio(reflect(-V, N));
    c += mix(seen, vec3(.12), .6 * paper) * (fresnel * 1.6 + mix(.13, .05, paper)) * gloss * open;
    c = pow(c / (1. + c * .28), vec3(1. / 2.2));
    color = vec4(c * cover, cover);
  }`;

  function drawLabels() {
    const width = 1376;
    const height = 704;
    const art = document.createElement('canvas');
    art.width = width;
    art.height = height * 2;
    const c = art.getContext('2d');
    [
      { side: 'A', title: 'side projects', paper: '#f2e2c6', ink: '#1d1815', stripes: ['#8c2c16', '#d43c1a', '#f4702a', '#f9ab36'] },
      { side: 'B', title: 'unreleased', paper: '#ece6f2', ink: '#17141f', stripes: ['#2b2168', '#5a45b8', '#8f78e6', '#c9b8f7'] }
    ].forEach(({ side, title, paper, ink, stripes }, index) => {
      c.setTransform(1, 0, 0, 1, 0, index * height);
      c.fillStyle = paper;
      c.fillRect(0, 0, width, height);
      stripes.forEach((stripe, i) => {
        c.fillStyle = stripe;
        c.fillRect(0, 262 + i * 78, width, 79);
      });
      c.fillStyle = stripes[1];
      c.fillRect(168, 60, 5, 142);
      c.fillStyle = ink;
      c.globalAlpha = .28;
      c.fillRect(205, 122, width - 262, 2.5);
      c.fillRect(205, 200, width - 262, 2.5);
      c.globalAlpha = 1;
      c.textAlign = 'left';
      c.font = '700 120px Tight, sans-serif';
      c.fillText(side, 56, 178);
      c.font = '620 138px Tight, sans-serif';
      c.fillText(title, 216, 182);
      c.textAlign = 'right';
      c.font = '700 74px Tight, sans-serif';
      c.fillText('C60', width - 56, 666);
    });
    return art;
  }

  // Returns the uniform locations, or null if this browser can't draw the tape.
  function prepare(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawLabels());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharper = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharper) gl.texParameteri(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return Object.fromEntries(['size', 'turn', 'spin', 'zoom', 'rim'].map(name => [name, gl.getUniformLocation(program, name)]));
  }

  function animate(gl, uniforms) {
    const rest = { yaw: .36, pitch: .27 };
    const warm = [1, .32, .12];
    const cool = [.42, .30, 1];
    // The side to rest on, in half turns.
    let home = work.classList.contains('flipped') ? 1 : 0;
    let yaw = home * Math.PI + rest.yaw;
    let pitch = rest.pitch;
    let yawSpeed = 0;
    let pitchSpeed = 0;
    let grab = null;
    let spin = 0;
    let rim = warm;
    let detail = 1.5;
    let sway = true;
    let drawn = 0;
    let checked = 0;
    let skipped = false;
    let shown = { yaw, pitch };

    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth * detail);
      canvas.height = Math.round(canvas.clientHeight * detail);
      draw();
    };

    function draw() {
      const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(.07), Math.sin(.07)];
      // Yaw, then pitch, then a slight roll, in column order.
      const tilted = [[cy, sp * sy, -cp * sy], [0, cp, sp], [sy, -sp * cy, cp * cy]];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width, canvas.height);
      gl.uniformMatrix3fv(uniforms.turn, false, tilted.flatMap(([x, y, z]) => [cr * x + sr * y, cr * y - sr * x, z]));
      gl.uniform1f(uniforms.spin, spin);
      gl.uniform1f(uniforms.zoom, Math.min(1.72, 1.02 * canvas.width / canvas.height));
      gl.uniform3f(uniforms.rim, ...rim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      shown = { yaw, pitch };
    }

    turnOver = () => {
      home++;
      yawSpeed += 3;
    };
    canvas.addEventListener('pointerdown', event => {
      grab = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!grab) return;
      const turned = (event.clientX - grab.x) * .0085;
      yaw += turned;
      pitch = Math.max(-1.1, Math.min(1.1, pitch + (event.clientY - grab.y) * .007));
      yawSpeed = yawSpeed * .6 + turned / Math.max(.008, (event.timeStamp - grab.time) / 1000) * .4;
      pitchSpeed = 0;
      grab = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    });
    for (const type of ['pointerup', 'pointercancel']) {
      canvas.addEventListener(type, event => {
        if (!grab) return;
        // A tape that was held still before letting go has no speed left.
        const held = event.timeStamp - grab.time > 80;
        yawSpeed = held ? 0 : Math.max(-8, Math.min(8, yawSpeed));
        // Settle on the nearest side. A throw can carry the tape off the side it started on, but not past another.
        const nearest = angle => Math.round((angle - rest.yaw) / Math.PI);
        home = nearest(yaw) === home ? nearest(yaw + yawSpeed * .2) : nearest(yaw);
        grab = null;
      });
    }

    new ResizeObserver(resize).observe(canvas);
    whileVisible(canvas, (now, elapsed) => {
      // If this device can't keep up, draw fewer pixels, then let the tape rest.
      drawn++;
      if (now - checked > 1000) {
        if (now - checked < 3000 && drawn < 40) {
          if (detail > .8) {
            detail *= .7;
            resize();
          } else {
            sway = false;
          }
        }
        checked = now;
        drawn = 0;
      }
      const dt = Math.min(.033, elapsed);
      const drift = sway && !reduced.matches ? 1 : 0;
      if (!grab && reduced.matches) {
        yaw = home * Math.PI + rest.yaw;
        pitch = rest.pitch;
        yawSpeed = pitchSpeed = 0;
      } else if (!grab) {
        yawSpeed += ((home * Math.PI + rest.yaw + Math.sin(now / 2300) * .13 * drift - yaw) * 34 - yawSpeed * 7.5) * dt;
        pitchSpeed += ((rest.pitch + Math.sin(now / 3100) * .06 * drift - pitch) * 34 - pitchSpeed * 8) * dt;
        yaw += yawSpeed * dt;
        pitch += pitchSpeed * dt;
      }
      const spinning = !audio.paused && drift;
      if (spinning) spin -= dt * 2;
      const b = Math.cos(yaw) < 0;
      if (b !== work.classList.contains('flipped')) show(b);
      const glow = b ? cool : warm;
      rim = rim.map((value, i) => value + (glow[i] - value) * Math.min(1, dt * 5));
      // Slow drifting looks the same at half the frame rate, and a still tape needs no drawing.
      const moved = Math.abs(yaw - shown.yaw) + Math.abs(pitch - shown.pitch) + Math.abs(rim[0] - glow[0]);
      const slow = Math.abs(yawSpeed) + Math.abs(pitchSpeed) < .3;
      skipped = !grab && (moved < .0005 && !spinning || slow && !skipped);
      if (!skipped) draw();
    });
  }

  show(false);
  flip.hidden = false;
  flip.addEventListener('click', () => turnOver ? turnOver() : show(!work.classList.contains('flipped')));

  // Compile just before the tape scrolls into view. Without a capable GPU the photo stays and the button still works.
  const approaching = new IntersectionObserver(async entries => {
    if (!entries.at(-1).isIntersecting) return;
    approaching.disconnect();
    const gl = canvas.getContext('webgl2', { antialias: false, failIfMajorPerformanceCaveat: true });
    await document.fonts.load('620 138px Tight').catch(() => {});
    const uniforms = gl && prepare(gl);
    if (!uniforms) return;
    photo.hidden = true;
    canvas.hidden = false;
    animate(gl, uniforms);
    canvas.addEventListener('webglcontextlost', () => {
      turnOver = null;
      canvas.hidden = true;
      photo.hidden = false;
      show(work.classList.contains('flipped'));
    });
  }, { rootMargin: '700px' });
  approaching.observe(stage);
}
