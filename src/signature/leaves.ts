import { kinds } from './stationery';

// The leaves of the open book, drawn by the graphics card as sharp as the screen allows.
// scripts/desk/home.py measured the light on a leaf in every place where it can stand; the
// shape of a leaf is repeated here line for line, so the two fit without a seam.
const folder = '/images/desk/home/';
const air = 38, gap = 24, first = -4, last = air + 3;     // N, GAP, FIRST and LAST of home.py
const columns = 45, rows = 14, rim = 103;
const width = .21, height = .297, stand = 8, fall = -66;
const tile = [56, 72] as const, tilesAcross = 20, brightest = 3;
const left = 19 / 48;                                      // the canvas covers the picture from here on

// Seen from the camera of home.py.
const matrix = [2.452632, -1.289109, -0.3692279, -0.3691541, 1.304088, 2.424463, 0.6944168, 0.694278, 2.069606e-08, 3.494748, -0.6179451, -0.6178216, 0.5672609, -0.2693949, 0.888114, 1.087916];
const eye = [0.2037176, -0.8181238, 0.7198001];

const places: number[] = [];
for (let q = first; q < last; q++) {
  const steps = q === gap ? 12 : Math.abs(q - gap) < 3 ? 6 : 3;
  for (let i = 0; i < steps; i++) places.push(q + i / steps);
}
places.push(last);

function layerOf(place: number) {
  let low = 0, high = places.length - 1;
  while (high - low > 1) {
    const middle = low + high >> 1;
    if (places[middle] <= place) low = middle; else high = middle;
  }
  return (low + (place - places[low]) / (places[high] - places[low]) + .5) / places.length;
}

// A leaf stands up out of the gutter, leans over and droops under its own weight.
function profiles() {
  const out = new Float32Array(181 * columns * 2), step = width / (columns - 1);
  for (let a = -90; a <= 90; a++) {
    const lean = a * Math.PI / 180;
    let x = 0, z = 0;
    for (let i = 0; i < columns - 1; i++) {
      const l = (i + .5) / (columns - 1);
      const bend = lean * (1 - .86 * Math.exp(-l / .13)) + .3 * Math.sin(2 * lean) * l * l * .8;
      const q = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, bend));
      x += Math.sin(q) * step;
      z += Math.cos(q) * step;
      out.set([x, z], ((a + 90) * columns + i + 1) * 2);
    }
  }
  return out;
}

const shape = `
precision highp float; precision highp sampler2D;
uniform mat4 matrix; uniform vec3 eye; uniform sampler2D profiles;
in vec4 leaf;  // its place, the layer of its light, its document
vec2 profile(float a, float i) {
  float low = clamp(floor(a + 90.), 0., 179.);
  return mix(texelFetch(profiles, ivec2(i, low), 0).xy, texelFetch(profiles, ivec2(i, low + 1.), 0).xy, a + 90. - low);
}
vec3 point(float i, float b) {
  float q = leaf.x, s = q / ${air}., c = clamp(s, 0., 1.), v = b / ${rows}., bow = sin(3.14159265 * c), t = c * ${air}., a;
  if (t <= ${gap}.) { float x = t / ${gap}.; a = 90. - ${90 - stand}. * (.42 * x + .58 * x * x * (1.9 - .9 * x)); }
  else if (t <= ${gap + 1}.) { float x = t - ${gap}.; a = ${stand}. + ${(fall - stand).toFixed(1)} * x * x * (3. - 2. * x); }
  else { float x = (t - ${gap + 1}.) / ${air - gap - 1}., r = 1. - x; a = ${fall}. - ${90 + fall}. * (1. - r * r); }
  a += -9. * bow * (v - .35) + bow * (1.1 * sin(v * 4.3 + s * 7.) + .5 * sin(v * 9.1 - s * 11.));
  vec2 p = profile(clamp(a, -90., 90.), i);
  float lie = min(0., s) * ${(air * .00035).toFixed(5)} - max(0., s - 1.) * ${(air * .00035).toFixed(5)};
  return vec3(p.x, (v - .5) * ${height}, .0052 + p.y + lie + .0004 * (1. - abs(2. * c - 1.)));
}
vec4 seen(vec3 p) {
  vec4 at = matrix * vec4(p, 1.);
  at.x = (at.x - ${(2 * left - 1).toFixed(6)} * at.w) / ${(1 - left).toFixed(6)} - at.w;
  return at;
}`;
const light = `
precision highp float; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DArray;
uniform sampler3D tone;
out vec4 color;
vec3 lit(vec3 stored) { return pow(stored, vec3(2.4)) * ${brightest}.; }
vec3 developed(vec3 l) {
  vec3 at = clamp((log2(max(l, 1e-4)) + 9.) / 13., 0., 1.);
  return texture(tone, (at * 31. + .5) / 32.).rgb;
}
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`;

const programs = {
  sheet: [`#version 300 es
${shape}
in vec2 at; out vec2 uv; out vec2 lamp;
void main() { uv = vec2(at.x / ${columns - 1}., at.y / ${rows}.); lamp = leaf.yz; gl_Position = seen(point(at.x, at.y)); }`, `#version 300 es
${light}
uniform sampler3D front, back; uniform sampler2DArray ink;
in vec2 uv; in vec2 lamp;
void main() {
  vec3 l = gl_FrontFacing ? texture(front, vec3(uv, lamp.x)).rgb : texture(back, vec3(uv, lamp.x)).rgb;
  float print = texture(ink, vec3(gl_FrontFacing ? uv.x : 1. - uv.x, 1. - uv.y, floor(lamp.y + .5))).r;
  float tooth = grain(floor(uv * vec2(1400., 1980.))) * .035 + grain(floor(uv * vec2(420., 594.))) * .025;
  color = vec4(developed(lit(l) * mix(.035, 1., pow(print, 2.2)) * (.97 + tooth)) + (grain(gl_FragCoord.xy) - .5) / 255., 1.);
}`],
  edge: [`#version 300 es
${shape}
in vec4 along; in vec2 side; out vec2 uv; out vec3 by;
void main() {
  vec3 p = point(along.x, along.y), way = point(along.z, along.w) - p;
  vec3 across = cross(way, eye - p);
  uv = vec2((side.y + .5) / ${rim}., leaf.y);
  by = vec3(clamp(vec2(along.x / ${columns - 1}., along.y / ${rows}.), .03, .97), leaf.y);
  gl_Position = seen(p + normalize(across) * side.x * .0003);
  gl_Position.z -= .00012 * gl_Position.w;
}`, `#version 300 es
${light}
uniform sampler3D front, back; uniform sampler2D gold;
in vec2 uv; in vec3 by;
void main() {
  // The gilt takes the light that falls on the paper beside it, and its own glints.
  vec3 near = max(lit(texture(front, by).rgb), lit(texture(back, by).rgb));
  color = vec4(developed(near * vec3(1.05, .74, .40) + lit(texture(gold, uv).rgb)), 1.);
}`],
} as const;

async function picture(name: string) {
  const image = new Image();
  image.src = folder + name;
  await image.decode();
  return image;
}
function pixels(image: HTMLImageElement) {
  const sheet = document.createElement('canvas');
  sheet.width = image.naturalWidth;
  sheet.height = image.naturalHeight;
  const ctx = sheet.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0);
  return new Uint8Array(ctx.getImageData(0, 0, sheet.width, sheet.height).data.buffer);
}

export type Leaves = NonNullable<Awaited<ReturnType<typeof bindLeaves>>>;

export async function bindLeaves(canvas: HTMLCanvasElement, small: boolean) {
  const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const [lamps, gilt, film, ...prints] = await Promise.all([picture('light.webp'), picture('gilt.webp'), picture('tone.webp'),
    ...Array.from({ length: kinds }, (_, i) => picture((small ? 's' : '') + 'ink' + i + '.webp'))]);
  if (gl.isContextLost()) return null;

  let unit = 0;
  function texture(target: number, filter: number, fill: () => void) {
    gl!.activeTexture(gl!.TEXTURE0 + unit);
    gl!.bindTexture(target, gl!.createTexture());
    for (const wrap of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T, gl!.TEXTURE_WRAP_R]) gl!.texParameteri(target, wrap, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(target, gl!.TEXTURE_MIN_FILTER, filter);
    gl!.texParameteri(target, gl!.TEXTURE_MAG_FILTER, filter === gl!.NEAREST ? filter : gl!.LINEAR);
    fill();
    return unit++;
  }
  // Tiles of a flat picture become the layers of a solid one.
  function solid(source: HTMLImageElement, [w, h]: readonly [number, number], across: number, depth: number, skip: number) {
    const data = pixels(source);
    return texture(gl!.TEXTURE_3D, gl!.LINEAR, () => {
      gl!.texStorage3D(gl!.TEXTURE_3D, 1, gl!.RGBA8, w, h, depth);
      gl!.pixelStorei(gl!.UNPACK_ROW_LENGTH, source.naturalWidth);
      for (let i = 0; i < depth; i++) {
        const n = skip + i;
        const from = (n % across * w + Math.floor(n / across) * h * source.naturalWidth) * 4;
        gl!.texSubImage3D(gl!.TEXTURE_3D, 0, 0, 0, i, w, h, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, data, from);
      }
      gl!.pixelStorei(gl!.UNPACK_ROW_LENGTH, 0);
    });
  }
  const units: Record<string, number> = {
    front: solid(lamps, tile, tilesAcross, places.length, 0),
    back: solid(lamps, tile, tilesAcross, places.length, places.length),
    tone: solid(film, [32, 32], 32, 32, 0),
    gold: texture(gl.TEXTURE_2D, gl.LINEAR, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gilt)),
    profiles: texture(gl.TEXTURE_2D, gl.NEAREST, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, columns, 181, 0, gl.RG, gl.FLOAT, profiles())),
    ink: texture(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, () => {
      const { naturalWidth: w, naturalHeight: h } = prints[0];
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.R8, w, h, kinds);
      prints.forEach((image, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RED, gl.UNSIGNED_BYTE, image));
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
      if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }),
  };

  const count = last - first + 1, instances = new Float32Array(count * 4), placed = gl.createBuffer();
  function build(name: keyof typeof programs, attributes: [string, number][], vertices: number[], order: number[]) {
    const program = gl!.createProgram();
    programs[name].forEach((source, i) => {
      const shader = gl!.createShader(i ? gl!.FRAGMENT_SHADER : gl!.VERTEX_SHADER)!;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      gl!.attachShader(program, shader);
    });
    gl!.linkProgram(program);
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) {
      throw new Error(gl!.getProgramInfoLog(program) + gl!.getAttachedShaders(program)!.map(q => gl!.getShaderInfoLog(q)).join());
    }
    gl!.useProgram(program);
    gl!.uniformMatrix4fv(gl!.getUniformLocation(program, 'matrix'), false, matrix);
    gl!.uniform3fv(gl!.getUniformLocation(program, 'eye'), eye);
    for (const key in units) gl!.uniform1i(gl!.getUniformLocation(program, key), units[key]);
    const array = gl!.createVertexArray();
    gl!.bindVertexArray(array);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(vertices), gl!.STATIC_DRAW);
    const stride = attributes.reduce((n, [, size]) => n + size, 0) * 4;
    let offset = 0;
    for (const [key, size] of attributes) {
      const at = gl!.getAttribLocation(program, key);
      gl!.enableVertexAttribArray(at);
      gl!.vertexAttribPointer(at, size, gl!.FLOAT, false, stride, offset);
      offset += size * 4;
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, placed);
    const at = gl!.getAttribLocation(program, 'leaf');
    gl!.enableVertexAttribArray(at);
    gl!.vertexAttribPointer(at, 4, gl!.FLOAT, false, 0, 0);
    gl!.vertexAttribDivisor(at, 1);
    gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl!.STATIC_DRAW);
    return () => {
      gl!.useProgram(program);
      gl!.bindVertexArray(array);
      gl!.drawElementsInstanced(gl!.TRIANGLES, order.length, gl!.UNSIGNED_SHORT, 0, count);
    };
  }
  const grid: number[] = [], order: number[] = [];
  for (let b = 0; b <= rows; b++) for (let i = 0; i < columns; i++) {
    const k = b * columns + i;
    grid.push(i, b);
    if (b < rows && i < columns - 1) order.push(k, k + 1, k + columns + 1, k, k + columns + 1, k + columns);
  }
  const round = [
    ...Array.from({ length: columns }, (_, i) => [i, 0]),
    ...Array.from({ length: rows }, (_, b) => [columns - 1, b + 1]),
    ...Array.from({ length: columns - 1 }, (_, i) => [columns - 2 - i, rows]),
  ];
  const line: number[] = [], strip: number[] = [];
  round.forEach((from, i) => {
    // The last point looks back, and is therefore drawn with its sides exchanged.
    const end = i === round.length - 1, to = end ? round[i - 1] : round[i + 1];
    for (const side of [-1, 1]) line.push(...from, ...to, end ? -side : side, i);
    if (!end) strip.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
  });
  const sheets = build('sheet', [['at', 2]], grid, order);
  const edges = build('edge', [['along', 4], ['side', 2]], line, strip);
  gl.enable(gl.DEPTH_TEST);

  const onTop = Array.from({ length: count }, (_, i) => first + i).sort((a, b) => Math.abs(a - gap) - Math.abs(b - gap));

  // `at` counts leaves; `loose` is how many of them are falling at the same time.
  // On a slow machine `detail` is lowered while they move.
  return function draw(at: number, loose: number, detail: number) {
    if (gl.isContextLost()) return;
    const ratio = Math.min(2, devicePixelRatio || 1) * detail;
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const whole = Math.floor(at), part = at - whole, middle = gap + .5, half = loose / 2;
    for (let i = 0; i < count; i++) {
      // The leaves on top are drawn first, so that the ones beneath cost nothing.
      const j = onTop[i], away = j + part - middle, far = away < 0 ? middle - first : last - middle;
      const reach = Math.abs(away);
      const place = middle + Math.sign(away) * (reach < half ? reach / loose : reach < far ? .5 + (reach - half) * (far - .5) / (far - half) : far);
      instances.set([place, layerOf(place), (((gap + 1 - j + whole) % kinds) + kinds) % kinds, 0], i * 4);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, placed);
    gl.bufferData(gl.ARRAY_BUFFER, instances, gl.DYNAMIC_DRAW);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    sheets();
    edges();
  };
}
