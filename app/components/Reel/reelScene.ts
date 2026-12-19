const COLUMNS = 36;
const ROWS = 18;
const CLICK_SLOP = 6;
const SETTLE_MS = 160;

const VERTEX = `#version 300 es
in vec2 corner;
uniform vec2 view;
uniform vec2 size;
uniform float center;
uniform float bend;
out vec2 uv;
void main() {
  vec2 p = corner * size;
  p.x += center;
  float across = p.x / (view.x * 0.5);
  float force = abs(bend);
  p.y *= 1.0 + force * (0.2 * across * across - 0.07);
  p.x *= 1.0 + force * 0.05 * across * across;
  p.x -= bend * size.x * 0.05 * cos(corner.y * 3.14159265);
  uv = vec2(corner.x + 0.5, 0.5 - corner.y);
  gl_Position = vec4(p / (view * 0.5), 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D image;
uniform float focus;
uniform float alpha;
out vec4 color;
void main() {
  vec3 c = texture(image, uv, -0.6).rgb;
  float gray = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(gray), c, focus);
  float a = alpha * mix(0.4, 1.0, focus);
  color = vec4(c * a, a);
}`;

type Tile = {
  film: string;
  poster: HTMLImageElement;
  texture: WebGLTexture;
  loaded: boolean;
  video: HTMLVideoElement | null;
  frame: number;
};

export type ReelScene = {
  go: (index: number) => void;
  step: (direction: number) => void;
  setPaused: (paused: boolean) => void;
  destroy: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  surface: HTMLElement;
  posters: HTMLImageElement[];
  films: string[];
  paused: boolean;
  onReady: () => void;
  onLost: () => void;
  onActive: (index: number) => void;
  onOpen: (index: number) => void;
  onProgress: (progress: number) => void;
};

const wrap = (value: number, total: number) => ((value % total) + total) % total;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function gridMesh() {
  const points: number[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const x0 = column / COLUMNS - 0.5;
      const x1 = (column + 1) / COLUMNS - 0.5;
      const y0 = row / ROWS - 0.5;
      const y1 = (row + 1) / ROWS - 0.5;
      points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  return new Float32Array(points);
}

export function createReelScene(options: Options): ReelScene | null {
  const { canvas, surface, posters, films } = options;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  const program = gl && !gl.isContextLost() ? compile(gl) : null;
  if (!gl || !program) return null;

  const count = films.length;
  const mesh = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, gridMesh(), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    view: uniform("view"),
    size: uniform("size"),
    center: uniform("center"),
    bend: uniform("bend"),
    focus: uniform("focus"),
    alpha: uniform("alpha"),
  };

  let position = -1.6;
  let target = 0;
  let bend = 0;
  let active = -1;
  let paused = options.paused;
  let dirty = true;
  let destroyed = false;
  let ready = false;
  let shownAt = 0;
  let frame = 0;
  let last = performance.now();
  let settleAt = 0;
  let drag: { id: number; x: number; from: number; moved: boolean; speed: number; lastX: number; lastT: number } | null = null;
  let view = { width: 1, height: 1, tile: 1, tileHeight: 1, pitch: 1, left: 0, ratio: 1 };

  function upload(tile: Tile, source: TexImageSource) {
    gl!.bindTexture(gl!.TEXTURE_2D, tile.texture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
    gl!.generateMipmap(gl!.TEXTURE_2D);
    tile.loaded = true;
    dirty = true;
  }

  const tiles: Tile[] = films.map((film, i) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const poster = posters[i]!;
    const tile: Tile = { film, poster, texture, loaded: false, video: null, frame: -1 };
    poster.loading = "eager";
    poster
      .decode()
      .catch(() => {})
      .then(() => {
        if (!destroyed && !tile.loaded && poster.naturalWidth > 0) upload(tile, poster);
      });
    return tile;
  });

  function measure() {
    const box = canvas.getBoundingClientRect();
    const tile = posters[0]!.parentElement!.getBoundingClientRect();
    const next = posters[1]?.parentElement?.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    view = {
      width: box.width,
      height: box.height,
      tile: tile.width,
      tileHeight: tile.height,
      pitch: next ? next.left - tile.left : tile.width,
      left: box.left,
      ratio,
    };
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  }

  function playing(tile: Tile) {
    if (!tile.video) {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = tile.film;
      tile.video = video;
    }
    return tile.video;
  }

  function nearest(index: number) {
    const base = Math.round(target);
    let delta = wrap(index - base, count);
    if (delta > count / 2) delta -= count;
    return base + delta;
  }

  function setActive(index: number) {
    if (index === active) return;
    tiles[active]?.video?.pause();
    active = index;
    const video = tiles[index]!.video;
    if (video) video.currentTime = 0;
    options.onActive(index);
  }

  function runFilm(idle: boolean) {
    const tile = tiles[active];
    if (!tile) return;
    const still = Math.abs(target - position) < 0.35;
    if (idle || paused || !still) {
      if (tile.video && !tile.video.paused) tile.video.pause();
      if (idle || paused) return;
    }
    const video = playing(tile);
    if (still && video.paused && !video.ended) video.play().catch(() => {});
    if (video.ended && !drag) {
      video.currentTime = 0;
      target = Math.round(target) + 1;
      return;
    }
    if (video.readyState >= 2 && video.currentTime !== tile.frame) {
      tile.frame = video.currentTime;
      upload(tile, video);
      if (video.duration) options.onProgress(video.currentTime / video.duration);
    }
  }

  function draw(now: number) {
    if (!shownAt) shownAt = now;
    const alpha = clamp((now - shownAt) / 500, 0, 1);
    if (alpha < 1) dirty = true;
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform2f(uniforms.view, view.width, view.height);
    gl!.uniform2f(uniforms.size, view.tile, view.tileHeight);
    gl!.uniform1f(uniforms.bend, bend);
    gl!.uniform1f(uniforms.alpha, alpha);
    const reach = Math.ceil(view.width / 2 / view.pitch + 0.5) + 1;
    const middle = Math.round(position);
    for (let i = middle - reach; i <= middle + reach; i++) {
      const tile = tiles[wrap(i, count)]!;
      const offset = i - position;
      const center = offset * view.pitch;
      if (!tile.loaded || Math.abs(center) > view.width / 2 + view.tile * 0.7) continue;
      gl!.uniform1f(uniforms.center, center);
      gl!.uniform1f(uniforms.focus, clamp(1.25 - Math.abs(offset) * 1.5, 0, 1));
      gl!.bindTexture(gl!.TEXTURE_2D, tile.texture);
      gl!.drawArrays(gl!.TRIANGLES, 0, COLUMNS * ROWS * 6);
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!tiles[0]!.loaded) return;

    if (settleAt && now > settleAt && !drag) {
      settleAt = 0;
      target = Math.round(target);
    }
    const before = position;
    position += (target - position) * (1 - Math.exp(-dt * (drag ? 16 : 6.5)));
    if (Math.abs(target - position) < 0.0004) position = target;
    const speed = dt > 0 ? (position - before) / dt : 0;
    const wanted = clamp(speed * 0.42, -1, 1);
    bend += (wanted - bend) * (1 - Math.exp(-dt * 9));
    if (Math.abs(bend) < 0.0008) bend = 0;
    if (position !== before || bend !== 0) dirty = true;

    setActive(wrap(Math.round(target), count));
    runFilm(document.hidden || canvas.closest("[inert]") !== null);

    if (!dirty) return;
    dirty = false;
    draw(now);
    if (!ready) {
      ready = true;
      options.onReady();
    }
  }

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    surface.setPointerCapture(e.pointerId);
    settleAt = 0;
    drag = { id: e.pointerId, x: e.clientX, from: target, moved: false, speed: 0, lastX: e.clientX, lastT: e.timeStamp };
  }

  function onPointerMove(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const distance = e.clientX - drag.x;
    if (Math.abs(distance) > CLICK_SLOP) {
      drag.moved = true;
      surface.dataset.dragging = "true";
    }
    if (!drag.moved) return;
    const dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.speed = drag.speed * 0.6 + ((e.clientX - drag.lastX) / dt) * 0.4;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    target = drag.from - distance / view.pitch;
  }

  function onPointerUp(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, speed, from, lastT } = drag;
    drag = null;
    delete surface.dataset.dragging;
    if (e.type === "pointercancel") {
      target = Math.round(target);
      return;
    }
    if (!moved) {
      const offset = (e.clientX - view.left - view.width / 2) / view.pitch;
      const hit = Math.round(position + offset);
      if (hit === Math.round(position)) options.onOpen(wrap(hit, count));
      else target = hit;
      return;
    }
    const flick = e.timeStamp - lastT < 60 ? (speed * 220) / view.pitch : 0;
    const landed = Math.round(target - flick);
    const direction = Math.sign(target - from);
    target = landed === Math.round(from) && Math.abs(target - from) > 0.12 ? landed + direction : landed;
  }

  function onWheel(e: WheelEvent) {
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const root = document.documentElement;
    if (!sideways && root.scrollHeight > window.innerHeight + 1) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : 1;
    target += clamp(((sideways ? e.deltaX : e.deltaY) * unit) / (view.pitch * 0.75), -0.6, 0.6);
    settleAt = performance.now() + SETTLE_MS;
  }

  function onLost(e: Event) {
    e.preventDefault();
    cancelAnimationFrame(frame);
    tiles.forEach((tile) => tile.video?.pause());
    options.onLost();
  }

  const resizes = new ResizeObserver(measure);
  resizes.observe(canvas);
  measure();
  surface.addEventListener("pointerdown", onPointerDown);
  surface.addEventListener("pointermove", onPointerMove);
  surface.addEventListener("pointerup", onPointerUp);
  surface.addEventListener("pointercancel", onPointerUp);
  surface.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("webglcontextlost", onLost);
  frame = requestAnimationFrame(tick);

  return {
    go(index) {
      settleAt = 0;
      target = nearest(index);
    },
    step(direction) {
      settleAt = 0;
      target = Math.round(target) + direction;
    },
    setPaused(value) {
      paused = value;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      resizes.disconnect();
      surface.removeEventListener("pointerdown", onPointerDown);
      surface.removeEventListener("pointermove", onPointerMove);
      surface.removeEventListener("pointerup", onPointerUp);
      surface.removeEventListener("pointercancel", onPointerUp);
      surface.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const tile of tiles) {
        tile.video?.pause();
        tile.video?.removeAttribute("src");
        tile.video?.load();
        gl.deleteTexture(tile.texture);
      }
      gl.deleteBuffer(mesh);
      gl.deleteProgram(program);
    },
  };
}
