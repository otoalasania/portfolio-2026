const COLUMNS = 36;
const ROWS = 18;
const CLICK_SLOP = 4;

const TILE_HEIGHT = 2.25;
const PITCH = 4.1;
const CAMERA = 8;
const DRAG = 0.012 / PITCH;
const FLICK = 0.5 / PITCH;
const TILE_WIDTH = (TILE_HEIGHT * 16) / 9;
const INTRO = 2000;

const VERTEX = `#version 300 es
in vec2 corner;
uniform vec2 view;
uniform vec2 size;
uniform vec2 center;
uniform float bend;
out vec2 uv;
void main() {
  vec2 p = corner * size;
  float across = clamp((p.x + center.x) / (view.x * 0.5), -1.0, 1.0);
  float middle = exp(-6.0 * across * across);
  float closer = bend * (0.8 * middle - 0.4 * across * across);
  p.x += center.x + 0.15 * bend * middle * (1.0 - 4.0 * corner.y * corner.y);
  p.y = p.y * (1.0 + 0.15 * bend * middle) + center.y;
  uv = vec2(corner.x + 0.5, 0.5 - corner.y);
  gl_Position = vec4(p / (view * 0.5), 0.0, 1.0 - closer / ${CAMERA}.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D image;
uniform float gray;
uniform float alpha;
out vec4 color;
void main() {
  vec3 c = texture(image, uv).rgb;
  c = mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), gray);
  color = vec4(c * alpha, alpha);
}`;

type Tile = {
  film: string;
  poster: HTMLImageElement;
  texture: WebGLTexture;
  loaded: boolean;
  video: HTMLVideoElement | null;
  frame: number;
  gray: number;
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
  onShift: (tiles: number) => void;
  onOpen: (index: number, frame: HTMLVideoElement | HTMLImageElement, box: DOMRect) => void;
  onLanded: () => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const between = (value: number, from: number, to: number) => clamp((value - from) / (to - from), 0, 1);
const glide = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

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
    gray: uniform("gray"),
    alpha: uniform("alpha"),
  };

  let position = 0;
  let target = 0;
  let velocity = 0;
  let bend = 0;
  let shift = 0;
  let active = -1;
  let paused = options.paused;
  let dirty = true;
  let destroyed = false;
  let ready = false;
  let shownAt = 0;
  let frame = 0;
  let last = performance.now();
  let drag: { id: number; x: number; from: number; moved: boolean; speed: number; lastX: number; lastT: number } | null = null;
  let view = { width: 1, height: 1, row: 0, cover: 1, unit: 1, box: new DOMRect() };
  let landed = false;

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
    const tile: Tile = { film, poster, texture, loaded: false, video: null, frame: -1, gray: i === 0 ? 0 : 1 };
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
    const strip = posters[0]!.closest("ul")!.getBoundingClientRect();
    const tile = posters[1]!.parentElement!.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const unit = tile.height / TILE_HEIGHT;
    const middle = box.left + box.width / 2;
    view = {
      width: box.width / unit,
      height: box.height / unit,
      row: (box.top + box.height / 2 - strip.top - tile.height / 2) / unit,
      cover: Math.max(box.width / tile.width, box.height / tile.height),
      unit,
      box: new DOMRect(middle - tile.width / 2, strip.top, tile.width, tile.height),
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
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = tile.film;
      tile.video = video;
    }
    return tile.video;
  }

  const stop = (index: number) => clamp(Math.round(index), 0, count - 1);

  function step(direction: number) {
    if (!landed) return;
    target = stop(Math.round(position) + direction);
  }

  function setActive(index: number) {
    if (index === active) return;
    tiles[active]?.video?.pause();
    active = index;
    options.onActive(index);
  }

  function runFilm(idle: boolean) {
    const tile = tiles[active]!;
    if (idle || paused) {
      tile.video?.pause();
      return;
    }
    const video = playing(tile);
    if (video.paused) video.play().catch(() => {});
    if (video.readyState >= 2 && video.currentTime !== tile.frame) {
      tile.frame = video.currentTime;
      upload(tile, video);
    }
  }

  function draw(now: number) {
    if (!shownAt) shownAt = now;
    const age = now - shownAt;
    const p = age / INTRO;
    if (p < 1) dirty = true;
    const shrink = glide(between(p, 0.1, 0.78));
    const size = view.cover + (1 - view.cover) * shrink;
    if (p >= 0.7 && !landed) {
      landed = true;
      options.onLanded();
    }
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform2f(uniforms.view, view.width, view.height);
    gl!.uniform1f(uniforms.bend, bend);
    const order = [...tiles.keys()].sort((a, b) => Math.abs(b - position) - Math.abs(a - position));
    for (const i of order) {
      const tile = tiles[i]!;
      const x = (i - position) * PITCH;
      if (!tile.loaded || Math.abs(x) > view.width / 2 + PITCH) continue;
      const grow = i === active ? size : 1;
      gl!.uniform2f(uniforms.size, TILE_WIDTH * grow, TILE_HEIGHT * grow);
      gl!.uniform2f(uniforms.center, x, view.row * (i === active ? shrink : 1));
      gl!.uniform1f(uniforms.gray, tile.gray);
      gl!.uniform1f(uniforms.alpha, i === active ? 1 : glide(between(p, 0.5, 0.95)));
      gl!.bindTexture(gl!.TEXTURE_2D, tile.texture);
      gl!.drawArrays(gl!.TRIANGLES, 0, COLUMNS * ROWS * 6);
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!tiles[0]!.loaded || dt <= 0) return;

    const before = position;
    position = drag ? target : position + (target - position) * ease(6.3, dt);
    if (Math.abs(target - position) < 0.0004) position = target;
    const moved = ((before - position) * PITCH) / (dt * 60);
    velocity += (moved - velocity) * ease(10.5, dt);
    const push = clamp(velocity * 12, -1.5, 1.5);
    const wanted = Math.sign(push) * Math.pow(Math.abs(push), 1.85) * 0.46;
    bend += (wanted - bend) * ease(drag ? 7 : 4.35, dt);
    if (Math.abs(bend) < 0.0005 && wanted === 0) bend = 0;
    if (Math.abs(velocity) < 0.00001) velocity = 0;
    if (position !== before || bend !== 0) dirty = true;

    tiles.forEach((tile, i) => {
      const gray = Math.abs(i - position) < 0.35 ? 0 : 1;
      if (tile.gray === gray) return;
      tile.gray += (gray - tile.gray) * ease(7.7, dt);
      if (Math.abs(gray - tile.gray) < 0.004) tile.gray = gray;
      dirty = true;
    });

    setActive(stop(position));
    const ride = active - position;
    if (shift !== ride) {
      shift += (ride - shift) * ease(10.5, dt);
      if (Math.abs(ride - shift) < 0.0004) shift = ride;
      options.onShift(shift);
    }
    runFilm(document.hidden);

    if (!dirty) return;
    dirty = false;
    draw(now);
    if (!ready) {
      ready = true;
      options.onReady();
    }
  }

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0 || !landed) return;
    surface.setPointerCapture(e.pointerId);
    target = position;
    drag = { id: e.pointerId, x: e.clientX, from: position, moved: false, speed: 0, lastX: e.clientX, lastT: e.timeStamp };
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
    if (dt > 0) drag.speed = drag.speed * 0.85 + ((e.clientX - drag.lastX) / dt) * 0.15;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
    target = clamp(drag.from - distance * DRAG, 0, count - 1);
  }

  function onPointerUp(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, speed } = drag;
    drag = null;
    delete surface.dataset.dragging;
    if (moved) {
      target = stop(target - speed * FLICK);
      return;
    }
    target = stop(position);
    if (e.type === "pointercancel" || e.clientY < view.box.top || e.clientY > view.box.bottom) return;
    const hit = Math.round(position + (e.clientX - view.box.x - view.box.width / 2) / (view.unit * PITCH));
    if (hit < 0 || hit >= count) return;
    if (hit === target) {
      const { video, poster } = tiles[hit]!;
      options.onOpen(hit, video && video.readyState >= 2 ? video : poster, view.box);
    }
    else target = hit;
  }

  function onWheel(e: WheelEvent) {
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!sideways && document.documentElement.scrollHeight > window.innerHeight + 1) return;
    e.preventDefault();
    if (!drag && landed) step(Math.sign(sideways ? e.deltaX : e.deltaY));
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
      target = stop(index);
    },
    step,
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
