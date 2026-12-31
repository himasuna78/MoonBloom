const T = THREE,
  S = new T.Scene(),
  cam = new T.PerspectiveCamera(56, 1, 0.1, 180),
  r = new T.WebGLRenderer({ antialias: true }),
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.ACESFilmicToneMapping;
r.toneMappingExposure = 1.08;
document.body.append(r.domElement);
onresize = () => {
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize();
S.fog = new T.FogExp2(0xb886ca, 0.025);
const sun = new T.DirectionalLight(0xffdfb6, 2);
sun.position.set(6, 10, 6);
S.add(sun, new T.HemisphereLight(0xffeeff, 0xae7dad, 1.7));
const mat = {},
  sphere = new T.SphereGeometry(1, 12, 9),
  cube = new T.BoxGeometry(),
  cone = new T.CylinderGeometry(0.04, 1, 1, 9),
  cyl = new T.CylinderGeometry(1, 1, 1, 32);
function at(o, x, y, z, p = S) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(...a) {
  return at(new T.Group(), ...a);
}
function shape(g, c, x, y, z, w, h, d, p = S) {
  let m = (mat[c] ??=
    c[0] == "!"
      ? new T.MeshBasicMaterial({ color: c.slice(1), fog: false })
      : new T.MeshLambertMaterial({ color: c }));
  let o = at(new T.Mesh(g, m), x, y, z, p);
  o.scale.set(w, h, d);
  return o;
}
const ball = (...a) => shape(sphere, ...a),
  box = (...a) => shape(cube, ...a),
  gold = "!#ffe5a0",
  pink = "!#ff90bf";
function glowTex() {
  let a = document.createElement("canvas");
  a.width = a.height = 96;
  let b = a.getContext("2d"),
    g = b.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.25, "#fff6");
  g.addColorStop(1, "#fff0");
  b.fillStyle = g;
  b.fillRect(0, 0, 96, 96);
  return new T.CanvasTexture(a);
}
const halo = new T.SpriteMaterial({
  map: glowTex(),
  blending: T.AdditiveBlending,
  depthWrite: false,
  color: 0xffb36b,
});
function light(x, y, z, size = 1, p = S) {
  let a = at(new T.Sprite(halo), x, y, z, p);
  a.scale.setScalar(size);
}
let sky = at(
  new T.Mesh(
    new T.SphereGeometry(105, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        "varying float v; void main(){v=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying float v; void main(){gl_FragColor=vec4(mix(vec3(.99,.57,.58),mix(vec3(.30,.19,.53),vec3(.039,.055,.21),smoothstep(.04,.42,v)),smoothstep(-.09,.12,v)),1.);}",
    }),
  ),
  0,
  0,
  0,
);
ball("!#fff1be", -9, 10, -60, 3, 3, 3);
light(-9, 10, -60, 20);
function points(pts, color, size, p = S) {
  return at(
    new T.Points(
      new T.BufferGeometry().setFromPoints(pts),
      new T.PointsMaterial({
        size,
        color,
        fog: false,
        map: halo.map,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    0,
    0,
    0,
    p,
  );
}
let seed = 7341,
  rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
points(
  Array.from(
    { length: 1600 },
    () => new T.Vector3(rand() * 100 - 50, rand() * 33, -65),
  ),
  0xffffff,
  0.6,
);
box("#3576a2", 0, -0.57, 0, 200, 0.2, 200);
for (let i = 0; i < 150; i++)
  box(
    "!#bcbee5",
    rand() * 50 - 25,
    -0.46,
    rand() * 46 - 28,
    rand() * 2,
    0.01,
    0.035,
  );
shape(cyl, "#efa779", 0, -0.4, 0, 20, 0.64, 19.5);
shape(cyl, "#468776", 0, -0.25, 0, 19.5, 0.5, 19);
for (let i = -17; i < 23; i++)
  for (let j = -2; j <= 2; j++)
    box(i % 2 ? "#db9e93" : "#ebb798", j * 1.1, 0.015, i, 1.08, 0.05, 0.97);
for (let i = 0; i < 14; i++) box("#b87557", 0, 0, -11 - i * 0.53, 5.5, 0.1, 0.5);
for (let sign of [-1, 1]) {
  for (let i = -15; i <= 15; i += 5) {
    let x = sign * Math.sqrt(18.3 ** 2 - i * i);
    if (
      Math.hypot(x - 10.5, i + 11.5) < 5.2 ||
      Math.hypot(x + 10.5, i + 11.5) < 5.2
    )
      continue;
    box("#663949", x, 0.8, i, 0.28, 1.6, 0.28);
    for (let k = 0; k < 3; k++)
      shape(
        cone,
        ["#175368", "#277472", "#429c85"][k],
        x,
        1.7 + k * 0.92,
        i,
        1.3 - 0.24 * k,
        2.6,
        1.3 - 0.24 * k,
      );
  }
  for (let z = -16; z <= 14; z += 6) {
    let x = sign * 3.15;
    box("#643854", x, 0.35, z, 0.15, 0.7, 0.15);
    box(gold, x, 0.81, z, 0.23, 0.33, 0.23);
    light(x, 0.84, z, 1.7);
  }
  const flowerZ = [
    ...Array.from({ length: 9 }, (_, i) => -7.6 + i * 1.25),
    ...Array.from({ length: 6 }, (_, i) => 5.6 + i * 1.25),
  ];
  for (const [i, z] of flowerZ.entries()) {
    const x = sign * 3.9;
    ball("#296658", x, 0.15, z, 0.34, 0.24, 0.32);
    ball(
      ["#ff486c", "#ff99ab", "#ffca71"][i % 3],
      x,
      0.4,
      z,
      0.13,
      0.13,
      0.13,
    );
  }
}
function gardenBed(x, z, palette) {
  shape(cyl, "#745064", x, 0.12, z, 2.45, 0.14, 1.55);
  shape(cyl, "#426754", x, 0.205, z, 2.3, 0.04, 1.42);
  const rim = shape(
    new T.TorusGeometry(1, 0.065, 7, 40),
    "#d8b27f",
    x,
    0.23,
    z,
    2.38,
    1.48,
    1,
  );
  rim.rotation.x = pi / 2;
  for (let i = 0; i < 14; i++) {
    const angle = (i * 2 * pi) / 14,
      px = x + 1.92 * cos(angle),
      pz = z + 1.13 * sin(angle);
    ball("#2c6e5d", px, 0.38, pz, 0.31, 0.25, 0.31);
    ball(palette[i % palette.length], px, 0.62, pz, 0.15, 0.15, 0.15);
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i * 2 * pi) / 6 + pi / 6,
      px = x + 1.06 * cos(angle),
      pz = z + 0.58 * sin(angle);
    ball("#36745e", px, 0.33, pz, 0.29, 0.22, 0.29);
    ball(palette[(i + 1) % palette.length], px, 0.53, pz, 0.13, 0.14, 0.13);
  }
  shape(cyl, "#79576e", x, 0.32, z, 0.4, 0.22, 0.4);
  ball("!#a9e3e7", x, 0.58, z, 0.18, 0.21, 0.18);
  const haloRing = shape(
    new T.TorusGeometry(0.27, 0.025, 6, 24),
    gold,
    x,
    0.51,
    z,
    1,
    1,
    1,
  );
  haloRing.rotation.x = pi / 2;
  light(x, 0.82, z, 0.8);
}
const gardenPalettes = [
  ["#ff649b", "#ffcb77", "#c887e6"],
  ["#ff91ad", "#ffe08a", "#9fe6d6"],
  ["#f26c9b", "#ffc27d", "#b28de5"],
  ["#ff7eae", "#ffd36f", "#85d7d1"],
];
for (const [x, z, palette] of [
  [-8.2, -5, gardenPalettes[0]],
  [8.2, -5, gardenPalettes[1]],
  [-8.2, 10, gardenPalettes[2]],
  [8.2, 10, gardenPalettes[3]],
])
  gardenBed(x, z, palette);
for (let z of [6, -1, -16]) {
  for (let s of [-1, 1]) box("#773d55", s * 3.25, 2.1, z, 0.13, 4.2, 0.13);
  for (let i = -10; i <= 10; i++) {
    let y = 3.35 + 0.008 * i * i;
    box("#462945", i * 0.31, y, z, 0.33, 0.027, 0.03).rotation.z = 0.064 * i;
    if (i % 2 == 0) {
      ball(i % 4 ? gold : pink, i * 0.31, y - 0.1, z, 0.09, 0.13, 0.09);
      light(i * 0.31, y - 0.1, z, 0.73);
    }
  }
}
// Branching garden paths and two destinations.
for (const side of [-1, 1]) {
  for (let j = 2; j <= 12; j++)
    for (let k = -1; k <= 1; k++)
      box(
        (j + k) % 2 ? "#db9e93" : "#ffc6ab",
        side * (j + 0.12),
        0.017,
        4 + k * 0.8,
        0.97,
        0.048,
        0.77,
      );
  for (let j = 3; j <= 7; j += 2)
    for (const edge of [-1, 1]) {
      box("#723b51", j * side, 0.29, 4 + edge * 1.5, 0.14, 0.58, 0.14);
      ball(gold, j * side, 0.64, 4 + edge * 1.5, 0.15, 0.15, 0.15);
      light(j * side, 0.65, 4 + edge * 1.5, 1);
    }
}
// East: glass dance tiles under a curved row of lights.
const tiles = [],
  speakerPulses = [],
  equalizerBars = [],
  danceRings = [];
let musicLevel = 0,
  musicBass = 0;
const musicLight = at(new T.PointLight(0xff69b4, 0, 9), 12, 1.4, 4);
box("#372746", 12, -0.07, 4, 6.9, 0.14, 6.9);
for (const z of [0.55, 7.45])
  box("!#7bdde0", 12, 0.04, z, 6.7, 0.045, 0.055);
for (const x of [8.55, 15.45])
  box("!#ff81b7", x, 0.04, 4, 0.055, 0.045, 6.7);
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) {
    let shade = new T.MeshBasicMaterial();
    const tile = at(new T.Mesh(cube, shade), 12 + i * 0.82, 0.032, 4 + j * 0.82);
    tile.scale.set(0.8, 0.042, 0.8);
    tiles.push([shade, i, j]);
  }
for (const [x, z] of [
  [8.8, 0.55],
  [15.2, 0.55],
  [8.8, 7.45],
  [15.2, 7.45],
]) {
  box("#35213f", x, 2.02, z, 0.2, 4.04, 0.2);
  box("#76506d", x, 0.14, z, 0.42, 0.28, 0.42);
  box("!#f17cac", x, 2.02, z + 0.11, 0.035, 3.45, 0.035);
  const crown = shape(new T.TorusGeometry(0.23, 0.035, 6, 20), gold, x, 4.05, z, 1, 1, 1);
  crown.rotation.x = pi / 2;
  light(x, 3.9, z, 0.8);
}
for (const z of [0.55, 7.45]) {
  box("#4b2e58", 12, 4.05, z, 6.5, 0.14, 0.16);
  box("!#75dce5", 12, 4.14, z, 6.15, 0.035, 0.045);
}
for (const x of [8.8, 15.2]) {
  box("#4b2e58", x, 4.05, 4, 0.16, 0.14, 6.5);
  box("!#ff84b4", x, 4.14, 4, 0.045, 0.035, 6.15);
}
box("#4b2e58", 12, 4.05, 4, 0.16, 0.14, 6.5);
box("!#75dce5", 12, 4.14, 4, 0.045, 0.035, 6.15);
for (const z of [2.35, 5.65])
  box("!#8964bf", 12, 3.97, z, 5.9, 0.045, 0.045);
for (let i = -12; i <= 12; i++) {
  let x = 12 + i * 0.25,
    y = 1 + Math.sqrt(9 - (x - 12) ** 2);
  ball(i % 2 ? pink : gold, x, y, 1, 0.103, 0.11, 0.103);
  if (i % 3 === 0) light(x, y, 1, 0.97);
}
for (const [radius, color] of [
  [0.88, "!#ff75b6"],
  [1.62, "!#75e0df"],
]) {
  const ring = shape(new T.TorusGeometry(radius, 0.025, 6, 48), color, 12, 0.095, 4, 1, 1, 1);
  ring.rotation.x = pi / 2;
  danceRings.push(ring);
}
shape(cyl, "#382341", 12, 3.95, 4, 0.055, 0.3, 0.055);
const discoBall = group(12, 3.57, 4);
ball("!#d9d4ff", 0, 0, 0, 0.34, 0.34, 0.34, discoBall);
const discoBand = shape(new T.TorusGeometry(0.39, 0.035, 6, 24), pink, 0, 0, 0, 1, 1, 1, discoBall);
discoBand.rotation.x = pi / 2;
shape(new T.TorusGeometry(0.39, 0.025, 6, 24), gold, 0, 0, 0, 1, 1, 1, discoBall);
const danceLights = [
  at(new T.PointLight(0xff68b0, 0, 6), 9.25, 3.4, 1.7),
  at(new T.PointLight(0x72dce3, 0, 6), 14.75, 3.4, 1.7),
  at(new T.PointLight(0xffd080, 0, 6), 9.25, 3.4, 6.3),
  at(new T.PointLight(0x9e7bff, 0, 6), 14.75, 3.4, 6.3),
];
function speakerStack(x) {
  const cab = group(x, 0, 1.8);
  box("#30213c", 0, 0.76, 0, 0.68, 1.45, 0.56, cab);
  box("#6c405d", 0, 1.51, 0, 0.75, 0.12, 0.62, cab);
  for (const [i, y] of [0.46, 1.06].entries()) {
    const ring = shape(new T.TorusGeometry(0.205, 0.036, 7, 24), i ? pink : gold, 0, y, 0.292, 1, 1, 1, cab);
    const cone = shape(cyl, "#1c1729", 0, y, 0.292, 0.17, 0.065, 0.17, cab);
    cone.rotation.x = pi / 2;
    speakerPulses.push({cone, ring});
    ball(i ? "#e46caa" : "#f1b6df", 0, y, 0.345, 0.055, 0.055, 0.025, cab);
  }
  light(x, 1.1, 2.12, 1.1);
}
speakerStack(10.05);
speakerStack(13.95);
const soundDeck = group(12, 0, 1.15);
box("#48304f", 0, 0.38, 0, 1.04, 0.7, 0.58, soundDeck);
box("#d95f97", 0, 0.76, 0.04, 0.95, 0.08, 0.5, soundDeck);
for (let i = -2; i <= 2; i++)
  ball(i % 2 ? "#a4f5ef" : gold, i * 0.15, 0.84 + Math.abs(i) * 0.035, 0.04, 0.055, 0.06, 0.045, soundDeck);
box("#251a34", 0, 0.39, 0.305, 0.78, 0.38, 0.04, soundDeck);
for (let i = -3; i <= 3; i++) {
  const bar = box(i % 2 ? "!#75e0df" : "!#ff78b5", i * 0.095, 0.31, 0.34, 0.052, 0.12, 0.025, soundDeck);
  equalizerBars.push({bar, phase: i * 0.9});
}
for (const x of [-0.32, 0.32]) {
  shape(cyl, "#251a34", x, 0.81, -0.02, 0.18, 0.035, 0.18, soundDeck);
  const platter = shape(new T.TorusGeometry(0.14, 0.022, 5, 20), gold, x, 0.84, -0.02, 1, 1, 1, soundDeck);
  platter.rotation.x = pi / 2;
  ball("#f4b4dc", x, 0.85, -0.02, 0.045, 0.045, 0.045, soundDeck);
}
// West: blossom grove and a suspended heart.
// Leave an opening on the east side for the branch path.
for (let j = 0; j < 7; j++) {
  const a = pi / 3 + (j * 2 * pi) / 9,
    x = -12 + cos(a) * 4,
    z = 4 - sin(a) * 4;
  box("#6c3b54", x, 1.21, z, 0.26, 2.42, 0.26);
  for (let n = 0; n < 6; n++) {
    const petalAngle = (n * 2 * pi) / 6;
    ball(
      n % 2 ? "#f591af" : "#e85c94",
    x + cos(petalAngle) * 0.58,
    2.65,
    z + sin(petalAngle) * 0.58,
    0.82,
    0.76,
    0.82,
    );
  }
  ball("#ffd69b", x, 2.69, z, 0.24, 0.22, 0.24);
  ball(gold, x, 1.83, z + 0.28, 0.12, 0.22, 0.12);
  light(x, 1.83, z + 0.28, 1.12);
}
shape(cyl, "#c98696", -12, 0, 4, 2.4, 0.095, 2.4);
for (let i = 0; i < 48; i++) {
  let a = (i * pi) / 24;
  ball(
    gold,
    -12 + 1.25 * sin(a) ** 3,
    2.05 + 0.076 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
    1.78,
    0.067,
    0.067,
    0.067,
  );
  ball("#f7b6b5", -12 + cos(a) * 2.35, 0.049, 4 + sin(a) * 2.35, 0.1, 0.04, 0.1);
}
const petals = points(
  Array.from(
    { length: 130 },
    () => new T.Vector3(rand() * 6 - 3, rand() * 3.6, rand() * 6 - 3),
  ),
  0xffb7d0,
  0.22,
);
petals.position.set(-12, 0, 4);
function sampleSongLevel() {
  let level = 0,
    bass = 0;
  if (songAnalyser && songFrequencyData && !songPlayer.paused && !songPlayer.ended) {
    songAnalyser.getByteFrequencyData(songFrequencyData);
    const bassBins = Math.max(1, Math.floor(songFrequencyData.length * 0.12));
    for (let i = 0; i < songFrequencyData.length; i++) level += songFrequencyData[i];
    for (let i = 0; i < bassBins; i++) bass += songFrequencyData[i];
    level = Math.min(1, level / songFrequencyData.length / 80);
    bass = Math.min(1, bass / bassBins / 70);
  }
  musicLevel += (level - musicLevel) * (level > musicLevel ? 0.28 : 0.12);
  musicBass += (bass - musicBass) * (bass > musicBass ? 0.34 : 0.14);
}
function garden(t, dt) {
  for (const [shade, i, j] of tiles)
    shade.color.setHSL(
      0.86 + 0.2 * sin(t * 1.8 + 0.75 * i + 0.42 * j) + musicBass * 0.08,
      0.72 + musicLevel * 0.18,
      Math.min(0.9, 0.55 + 0.11 * sin(t * 2 + j) + musicLevel * 0.17 + musicBass * 0.1),
    );
  const pos = petals.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, (pos.getY(i) + 3.6 - dt * (0.23 + (i % 4) * 0.07)) % 3.6);
  pos.needsUpdate = true;
  petals.position.x = -12 + 0.3 * sin(t);
}
// The south beach overlaps the main island. Wave crests follow its shoreline.
shape(cyl, "#ffc995", 0, -0.21, 13, 15.5, 0.4, 9.5);
ball("!#ffefb6", -6, 7.8, 66, 2.8, 2.8, 2.8);
light(-6, 7.8, 66, 17);
points(
  Array.from(
    { length: 900 },
    (_, i) => new T.Vector3(48 * sin(i * 1.93), 17 + 16 * sin(i * 1.21), 65),
  ),
  0xffeed5,
  0.56,
);
const water = new T.Mesh(
  new T.PlaneGeometry(155, 155, 110, 110),
  new T.ShaderMaterial({
    uniforms: { clock: { value: 0 } },
    side: T.DoubleSide,
    vertexShader: `uniform float clock;varying vec3 v;
 void main(){vec3 p=position; p.z=.086*sin(p.y*2.+clock*1.65)+.045*cos(p.x*1.7+clock*.9);
 v=vec3(p.x,-p.y,p.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float clock;varying vec3 v;
 void main(){
 float dist=(length(vec2(v.x*.54,v.y-13.))-7.);
 float wave=sin(dist*6.-clock*1.7+sin(v.x*1.4)*.42+v.z*3.);
 float line=sin(v.y*22.+clock*1.7+2.*sin(v.x*3.+clock*.45));
 vec3 base=mix(vec3(.10,.65,.72),vec3(.075,.15,.37),smoothstep(0.,10.,dist));
 base+=.12*wave+.11*v.z;
 base+=vec3(.6,.46,.39)*smoothstep(.91,1.,line)*exp(-abs(v.x+5.)*.34);
 base+=vec3(.58,.56,.49)*smoothstep(.78,1.,wave)*(1.-smoothstep(.1,2.,dist));
 gl_FragColor=vec4(mix(base,vec3(.86,.52,.65),smoothstep(13.,67.,length(v.xy))),1.);
 }`,
  }),
);
water.rotation.x = -pi / 2;
at(water, 0, -0.19, 0);
for (let i = 0; i < 72; i++) {
  const a = (i * pi) / 72,
    x = 12.8 * cos(a),
    z = 13 + 6.88 * sin(a);
  if (Math.abs(x) < 4.7 && z > 13.4 && z < 21.6) continue;
  ball(
    i % 4 ? "#f8d9ab" : "#cda79c",
    x,
    0,
    z,
    0.07 + rand() * 0.16,
    0.045,
    0.09,
  );
}
for (const x of [-9.6, 9.6]) {
  const z = Math.abs(x) > 5 ? 13 : 16.7;
  const palm = group(x, 0, z);
  palm.rotation.z = 0.13 * Math.sign(x);
  for (let i = 0; i < 9; i++)
    shape(
      cyl,
      i % 2 ? "#985245" : "#ae7052",
      0,
      i * 0.39,
      0,
      0.183 - 0.006 * i,
      0.4,
      0.183 - 0.006 * i,
      palm,
    );
  for (let i = 0; i < 8; i++) {
    const leaf = group(0, 3.33, 0, palm);
    leaf.rotation.y = (i * pi) / 4;
    ball(
      i % 2 ? "#19776a" : "#40b181",
      0.92,
      0,
      0,
      1.23,
      0.14,
      0.35,
      leaf,
    ).rotation.z = i % 2 ? -0.22 : 0.13;
  }
  for (let i = 0; i < 3; i++)
    ball(
      "#773b3c",
      0.3 * cos(i * 2),
      3.04,
      0.3 * sin(i * 2),
      0.19,
      0.23,
      0.19,
      palm,
    );
}
// Double swing, suspended from a single axle.
const wood = "#874443",
  oak = "#cf8560",
  rope = "#ffd29c";
function bench(parent, width) {
  box(oak, 0, 0, 0, width, 0.13, 0.59, parent);
  for (let i = 0; i < 2; i++)
    box(wood, 0, 0.23 + i * 0.23, -0.295, width, 0.18, 0.085, parent);
}
const swing = group(-8, 3.34, 16);
const swingWood = "#59364f";
box(swingWood, -8, 3.4, 16, 3.95, 0.2, 0.22);
for (let side of [-1, 1]) {
  for (let s of [-1, 1])
    box(
      swingWood,
      -8 + side * 1.62,
      1.7,
      16 + s * 0.61,
      0.16,
      3.6,
      0.16,
    ).rotation.x = -s * 0.345;
  box(rope, side * 1.17, -1.34, 0, 0.044, 2.68, 0.044, swing);
}
for (let j = -6; j <= 6; j++) {
  ball(j % 2 ? pink : gold, -8 + j * 0.29, 3.24, 16.12, 0.062, 0.09, 0.062);
}
const swingSeat = group(0, -2.67, 0, swing);
bench(swingSeat, 2.55);
box("#e75c91", 0, 0.11, 0.035, 2.45, 0.13, 0.55, swingSeat);
box("#bd456f", 0, 0.37, -0.25, 2.36, 0.44, 0.14, swingSeat);
box(gold, 0, 0.06, 0.32, 2.48, 0.055, 0.055, swingSeat);
const swingHalo = group(-8, 3.62, 12.25);
shape(new T.TorusGeometry(3.12, 0.055, 7, 64), "#f07fc1", 0, 0, 0, 1, 1, 1, swingHalo);
for (let i = 0; i < 10; i++) {
  const a = (i * 2 * pi) / 10;
  const spoke = box(i % 2 ? "#b879dc" : "#f7a4d6", 1.56 * cos(a), 1.56 * sin(a), 0, 3.12, 0.035, 0.035, swingHalo);
  spoke.rotation.z = a;
  ball(i % 2 ? pink : gold, 3.12 * cos(a), 3.12 * sin(a), 0, 0.105, 0.105, 0.105, swingHalo);
  light(3.12 * cos(a), 3.12 * sin(a), 0, 0.95, swingHalo);
}
light(-8, 2.2, 16.1, 2.4);
// Bonfire, luminous embers and warm local light.
const flames = [],
  fireLight = at(new T.PointLight(0xff7629, 7, 5), 8, 0.92, 17.26);
bench(group(8, 0.51, 15.48), 2.63);
for (const x of [-1, 1]) box(wood, 8 + x, 0.25, 15.48, 0.18, 0.5, 0.43);
for (let i = 0; i < 13; i++) {
  let a = (i * 2 * pi) / 13;
  ball(
    "#735866",
    8 + 0.7 * cos(a),
    0.12,
    17.26 + 0.7 * sin(a),
    0.21,
    0.15,
    0.19,
  );
  if (i < 6)
    shape(cyl, "#662e2b", 8, 0.21, 17.26, 0.117, 1.32, 0.117).rotation.set(
      pi / 2,
      i * 0.55,
      0,
      "YXZ",
    );
  const f = shape(
    cone,
    ["!#ff5514", "!#ffad28", gold][i % 3],
    8 + 0.27 * cos(a),
    0.6,
    17.26 + 0.27 * sin(a),
    0.21,
    0.8,
    0.21,
  );
  flames.push(f);
}
const sparks = points(
  Array.from(
    { length: 38 },
    () => new T.Vector3(rand() - 0.5, rand() * 2, rand() - 0.5),
  ),
  0xffaf40,
  0.16,
);
sparks.position.set(8, 0.35, 17.26);
// Rotating spokes and gravity-level gondolas.
const wheel = group(10.5, 4.15, -11.5),
  cars = [];
for (let i = 0; i < 6; i++) {
  const angle = (i * pi) / 3;
  box(
    i % 2 ? gold : pink,
    1.73 * cos(angle),
    1.73 * sin(angle),
    0,
    3.46,
    0.046,
    0.06,
    wheel,
  ).rotation.z = angle;
  const car = group(0, 0, 0);
  cars.push(car);
  bench(car, 2.28);
  box("#503657", 0, 0, -0.33, 0.18, 0.19, 0.75, car);
  box("#ffe2a9", 0, 0.02, -0.315, 2.3, 0.045, 0.05, car);
  box(i % 2 ? "#7d4fb6" : "#e4557c", 0, -0.235, -0.063, 2.34, 0.28, 0.61, car);
  box(gold, 0, 0.39, 0.35, 2.31, 0.048, 0.05, car);
  for (let sign of [-1, 1])
    box(wood, 1.1 * sign, 0.19, 0.32, 0.061, 0.43, 0.061, car);
}
for (let rad of [1.15, 3.38, 3.56])
  shape(
    new T.TorusGeometry(rad, 0.048, 6, 64),
    rad === 3.38 ? pink : gold,
    0,
    0,
    0,
    1,
    1,
    1,
    wheel,
  );
for (let s of [-1, 1])
  box("#503657", 10.5 + s * 0.94, 2, -11.93, 0.24, 4.66, 0.23).rotation.z =
    s * 0.425;
ball(pink, 10.5, 4.15, -11.5, 0.47, 0.47, 0.25);
light(10.5, 4.15, -11.17, 2.7);
// A silent canvas short alternates with the room's pictures.
const film = document.createElement("canvas");
film.width = 768;
film.height = 432;
const g = film.getContext("2d"),
  filmPlayer = document.getElementById("filmPlayer"),
  texture = new T.CanvasTexture(film);
texture.colorSpace = T.SRGBColorSpace;
texture.generateMipmaps = false;
texture.minFilter = T.LinearFilter;
const screen = at(
  new T.Mesh(
    new T.PlaneGeometry(5.6, 3.15),
    new T.MeshBasicMaterial({ map: texture, fog: false }),
  ),
  -10.5,
  2.69,
  -11.5,
);
box("#462745", -10.5, 2.69, -11.62, 5.88, 3.47, 0.18);
for (const x of [-13.1, -7.9]) box(wood, x, 1.4, -11.8, 0.2, 2.8, 0.18);
for (let i = -10; i <= 10; i++)
  ball(gold, -10.5 + i * 0.28, 4.38, -11.46, 0.046, 0.046, 0.046);
box("!#ff6eaa", -13.4, 2.69, -11.45, 0.035, 2.92, 0.035);
box("!#78dce9", -7.6, 2.69, -11.45, 0.035, 2.92, 0.035);
box("!#ff8bc1", -10.5, 0.9, -11.42, 5.1, 0.035, 0.035);
const cinemaLights = [
    at(new T.PointLight(0xff69a8, 1.1, 9), -14.1, 2.4, -10.15),
    at(new T.PointLight(0x7187ff, 1.1, 9), -6.9, 2.4, -10.15),
    at(new T.PointLight(0xffc58a, 1.25, 10), -10.5, 4.35, -10.1),
  ],
  cinemaMeters = [];
function cinemaSpeaker(x) {
  const cab = group(x, 0, -11.2);
  box("#30213c", 0, 0.98, 0, 0.68, 1.9, 0.56, cab);
  box("#6c405d", 0, 1.96, 0, 0.74, 0.12, 0.62, cab);
  for (const [i, y] of [0.55, 1.35].entries()) {
    const ring = shape(
        new T.TorusGeometry(0.21, 0.035, 7, 24),
        i ? pink : gold,
        0,
        y,
        0.292,
        1,
        1,
        1,
        cab,
      ),
      cone = shape(cyl, "#1c1729", 0, y, 0.292, 0.17, 0.065, 0.17, cab);
    cone.rotation.x = pi / 2;
    cinemaMeters.push({ cone, ring, phase: x + i });
    ball(i ? "#e46caa" : "#f1b6df", 0, y, 0.345, 0.055, 0.055, 0.025, cab);
  }
  light(x, 1.65, -10.55, 1.2);
}
cinemaSpeaker(-14.1);
cinemaSpeaker(-6.9);
const photoHall = group(0, 0, 17.5),
  hallFrames = [];
photoHall.rotation.y = pi;
box("#85616d", 0, 0.05, 0, 8.3, 0.16, 7.35, photoHall);
box("#d4ae83", 0, 0.145, 0, 8.22, 0.035, 7.28, photoHall);
box("#85616d", 0, 0.17, 0, 8.05, 0.035, 7.08, photoHall);
box("#59394f", 0, 0.2, 0.55, 2.58, 0.035, 5.65, photoHall);
for (const x of [-1.22, 1.22])
  box("#d5aa7d", x, 0.222, 0.55, 0.035, 0.012, 5.48, photoHall);
box("#68434f", 0, 2.08, -3.72, 8.55, 4.16, 0.3, photoHall);
for (const x of [-4.12, 4.12]) {
  box("#68434f", x, 2.08, 0, 0.3, 4.16, 7.65, photoHall);
  box(gold, x, 4.18, 0, 0.39, 0.16, 7.7, photoHall);
}
box("#49334d", 0, 4.12, 0, 8.55, 0.16, 7.65, photoHall);
box("#bc916f", 0, 4.025, 0, 6.95, 0.035, 5.95, photoHall);
box("#49334d", 0, 3.995, 0, 6.72, 0.035, 5.72, photoHall);
for (const x of [-2.22, 2.22]) {
  box("#734356", x, 2.08, 3.72, 0.42, 4.16, 0.42, photoHall);
  box(gold, x, 3.98, 3.72, 0.52, 0.16, 0.53, photoHall);
  light(x, 3.55, 13.78, 1.7);
}
box("#68434f", 0, 4.04, 3.72, 4.85, 0.42, 0.42, photoHall);
box(gold, 0, 4.18, -3.72, 8.55, 0.16, 0.4, photoHall);
box("#56394e", 0, 4.58, 3.99, 3.2, 0.72, 0.16, photoHall);
box(gold, 0, 4.58, 4.085, 3.04, 0.56, 0.025, photoHall);
function hallSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#56394e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#e5c28c";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4d9af";
  ctx.font = "600 20px system-ui";
  ctx.fillText("MOONBLOOM  /  PRIVATE GALLERY", 320, 55);
  ctx.fillStyle = "#fff2dd";
  ctx.font = "italic 42px Georgia";
  ctx.fillText("Gallery of Us", 320, 112);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
at(
  new T.Mesh(
    new T.PlaneGeometry(2.86, 0.48),
    new T.MeshBasicMaterial({ map: hallSignTexture(), transparent: false }),
  ),
  0,
  4.58,
  4.105,
  photoHall,
);
for (const x of [-2.3, 0, 2.3])
  at(new T.PointLight(0xffd19a, 1.15, 7, 2), x, 3.35, -0.5, photoHall);
const chandelierRing = shape(
  new T.TorusGeometry(0.7, 0.035, 8, 36),
  gold,
  0,
  3.62,
  0,
  1,
  1,
  1,
  photoHall,
);
chandelierRing.rotation.x = pi / 2;
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2;
  const x = Math.cos(angle) * 0.7;
  const z = Math.sin(angle) * 0.7;
  shape(new T.SphereGeometry(0.09, 10, 8), "#ffe2a8", x, 3.57, z, 1, 1, 1, photoHall);
}
shape(new T.CylinderGeometry(0.025, 0.025, 0.52, 8), gold, 0, 3.84, 0, 1, 1, 1, photoHall);
for (const y of [0.48, 3.43]) {
  box("#c49a78", 0, y, -3.49, 7.85, 0.065, 0.065, photoHall);
  for (const x of [-3.94, 3.94])
    box("#c49a78", x, y, 0, 0.065, 0.065, 6.8, photoHall);
}
for (const side of [-1, 1])
  for (const z of [-1.85, 1.85]) {
    box("#75505f", side * 3.84, 3.22, z, 0.16, 0.32, 0.24, photoHall);
    box("!#ffe0ad", side * 3.73, 3.17, z, 0.08, 0.16, 0.12, photoHall);
    light(side * 3.66, 3.18, z, 0.95, photoHall);
    at(new T.PointLight(0xffc98c, 0.52, 4.2, 2), side * 3.45, 3.08, z, photoHall);
  }
function galleryBench(x, rotation) {
  const seat = group(x, 0.22, 0.62, photoHall);
  seat.rotation.y = rotation;
  box("#3e2947", 0, 0.35, 0, 1.3, 0.16, 0.54, seat);
  box("#985b78", 0, 0.7, -0.18, 1.3, 0.54, 0.18, seat);
  box("#d7a0ad", 0, 0.49, 0.045, 1.18, 0.12, 0.42, seat);
  for (const lx of [-0.52, 0.52])
    for (const lz of [-0.18, 0.18])
      box("#c49a78", lx, 0.18, lz, 0.075, 0.36, 0.075, seat);
}
galleryBench(-2.72, pi / 2);
galleryBench(2.72, -pi / 2);
const hallMedallion = group(0, 0.26, 0.55, photoHall);
for (const [radius, color] of [
  [0.78, gold],
  [0.59, pink],
]) {
  const ring = shape(new T.TorusGeometry(radius, 0.028, 6, 40), color, 0, 0, 0, 1, 1, 1, hallMedallion);
  ring.rotation.x = pi / 2;
}
ball("!#9fe4df", 0, 0.025, 0, 0.14, 0.035, 0.14, hallMedallion);
function addHallFrame(x, y, z, rotation) {
  const backing = box("#f3c78c", x, y, z, 1.57, 1.48, 0.13, photoHall);
  backing.rotation.y = rotation;
  const mat = new T.MeshBasicMaterial({ color: 0xffffff });
  const image = at(new T.Mesh(new T.PlaneGeometry(1.34, 1.24), mat), x + 0.09 * sin(rotation), y, z + 0.09 * cos(rotation), photoHall);
  image.rotation.y = rotation;
  hallFrames.push(mat);
}
for (const x of [-3, -1, 1, 3]) addHallFrame(x, 2.27, -3.53, 0);
for (const z of [-2.75, -0.95, 0.95, 2.75]) {
  addHallFrame(-3.82, 2.24, z, pi / 2);
  addHallFrame(3.82, 2.24, z, -pi / 2);
}
function hallPlaceholderTexture(index) {
  const colors = [
    ["#362844", "#89546d"],
    ["#273746", "#667a86"],
    ["#493044", "#ad705f"],
    ["#313251", "#856783"],
  ][index % 4];
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 400, 360);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 400, 360);
  ctx.strokeStyle = "#e8c994";
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, 368, 328);
  ctx.strokeStyle = "#e8c99488";
  ctx.lineWidth = 1;
  ctx.strokeRect(25, 25, 350, 310);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5d9ae";
  ctx.font = "600 15px system-ui";
  ctx.fillText("MOONBLOOM  /  MEMORY NO. " + String(index + 1).padStart(2, "0"), 200, 61);
  ctx.beginPath();
  ctx.arc(200, 166, 68, 0, Math.PI * 2);
  ctx.strokeStyle = "#f5d9ae99";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fff0d9";
  ctx.font = "italic 65px Georgia";
  ctx.fillText("Us", 200, 190);
  ctx.fillStyle = "#f5d9ae";
  ctx.font = "italic 24px Georgia";
  ctx.fillText("A memory to frame", 200, 275);
  ctx.fillRect(152, 300, 96, 2);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
const hallPlaceholderTextures = hallFrames.map((_, index) =>
  hallPlaceholderTexture(index),
);
for (let i = 0; i < 6; i++) {
  const x = -2.5 + i;
  ball(i % 2 ? pink : gold, x, 3.85, 3.98, 0.11, 0.14, 0.1, photoHall);
}
const row = group(-10.5, 0.47, -7);
row.rotation.y = pi;
bench(row, 2.64);
for (const s of [-1, 1]) box(wood, -10.5 + s, 0.24, -7, 0.18, 0.48, 0.43);
let reel = null,
  stills = [],
  lastFrame = -1;
function project(time) {
  if (reel !== data.photos) {
    reel = data.photos;
    stills = reel.map((src) => {
      const im = new Image();
      im.src = src;
      return im;
    });
  }
  if (lastFrame === Math.floor(time * 16)) return;
  lastFrame = Math.floor(time * 16);
  let sky = g.createLinearGradient(0, 0, 0, 432);
  sky.addColorStop(0, "#171243");
  sky.addColorStop(0.8, "#ff887d");
  sky.addColorStop(1, "#49234c");
  g.fillStyle = sky;
  g.fillRect(0, 0, 768, 432);
  function disc(x, y, r, c) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = c;
    g.fill();
  }
  for (let i = 0; i < 95; i++)
    disc(
      (i * 73 + time * 2) % 768,
      (i * i) % 209,
      1 + 0.72 * sin(time * 2 + i),
      "#fff2de",
    );
  disc(531, 162 + 20 * cos(time * 0.24), 74, "#ffedb8");
  for (let j = 0; j < 4; j++) {
    g.beginPath();
    g.moveTo(0, 432);
    for (let x = 0; x <= 770; x += 5)
      g.lineTo(
        x,
        240 +
          j * 49 +
          42 * sin(x * 0.014 + time * 0.16 + j * 2) +
          18 * sin(x * 0.031 + time * 0.32),
      );
    g.lineTo(768, 432);
    g.fillStyle = ["#c46177", "#894579", "#522d64", "#20183e"][j];
    g.fill();
  }
  for (let i = 0; i < 19; i++) {
    const x = (i * 137 + 18 * sin(time + i)) % 768,
      y = 440 - ((time * 27 + i * 65) % 470);
    g.fillStyle = "#ffd377";
    g.fillRect(x, y, 9, 14);
    disc(x + 4, y + 6, 14, "#ffcf781f");
  }
  if (filmPlayer.readyState >= 2 && filmPlayer.videoWidth) {
    g.drawImage(filmPlayer, 0, 0, 768, 432);
  } else {
    const slot = Math.floor(time / 5) % (stills.length + 1),
      photo = stills[slot - 1];
    if (photo?.naturalWidth) {
      const sc = Math.min(680 / photo.width, 384 / photo.height),
        w = photo.width * sc,
        h = photo.height * sc;
      g.fillStyle = "#fff7de";
      g.fillRect(378 - w / 2, 210 - h / 2, w + 12, h + 12);
      g.drawImage(photo, 384 - w / 2, 216 - h / 2, w, h);
    } else {
      g.textAlign = "center";
      g.fillStyle = "#fff4d1";
      g.font = "italic bold 49px Georgia";
      g.fillText(data.names || "Moonbloom", 384, 343, 700);
    }
  }
  texture.needsUpdate = true;
}
function scenery(t) {
  const age = Math.max(0, t - begin / 1000);
  sampleSongLevel();
  const cinemaActive = !filmPlayer.paused;
  cinemaLights[0].intensity = cinemaActive ? 1.45 + 0.3 * sin(t * 1.8) : 0.7;
  cinemaLights[1].intensity = cinemaActive ? 1.45 + 0.3 * sin(t * 1.8 + pi) : 0.7;
  cinemaLights[2].intensity = cinemaActive ? 1.45 + 0.24 * sin(t * 2.4) : 0.8;
  cinemaMeters.forEach(({cone, ring, phase}) => {
    const pulse = cinemaActive ? 1 + 0.1 * (0.5 + 0.5 * sin(t * 7 + phase)) : 1;
    cone.scale.set(0.17 * pulse, 0.065 * pulse, 0.17 * pulse);
    ring.scale.setScalar(pulse);
  });
  musicLight.intensity = 0.25 + musicLevel * 3.2 + musicBass * 3.6;
  musicLight.color.setHSL((0.88 + 0.06 * sin(t * 0.8) + musicBass * 0.08) % 1, 0.82, 0.66);
  discoBall.rotation.set(0.18 * sin(t * 0.7), t * 0.42, 0.1 * cos(t * 0.55));
  danceRings.forEach((ring, i) => ring.scale.setScalar(1 + musicBass * (0.08 + i * 0.07)));
  equalizerBars.forEach(({bar, phase}) => {
    const height = 0.06 + 0.12 * musicLevel * (0.35 + 0.65 * (0.5 + 0.5 * sin(t * 8 + phase))) + 0.12 * musicBass;
    bar.scale.y = height;
    bar.position.y = 0.25 + height / 2;
  });
  danceLights.forEach((lamp, i) => {
    lamp.intensity = 0.18 + musicLevel * 1.8 + musicBass * (1.2 + sin(t * 5 + i * 1.6));
  });
  speakerPulses.forEach(({cone, ring}) => {
    const pulse = 1 + musicLevel * 0.35 + musicBass * 0.5;
    cone.scale.set(0.17 * pulse, 0.065 * pulse, 0.17 * pulse);
    ring.scale.setScalar(pulse);
  });
  const rideKind = pair?.kind;
  const a = (rideKind === "wheel" ? age * 0.32 : t * 0.13) - pi / 2;
  wheel.rotation.z = a;
  cars.forEach((car, i) =>
    car.position.set(
      10.5 + 3.47 * cos(a + (i * pi) / 3),
      4.15 + 3.47 * sin(a + (i * pi) / 3),
      -10.9,
    ),
  );
  swing.rotation.x =
    rideKind === "swing"
      ? 0.5 * sin(age * 1.91) * Math.min(age, 1)
      : 0.055 * sin(1.91 * t);
  swingSeat.rotation.x = -swing.rotation.x * 0.7;
  water.material.uniforms.clock.value = t;
  fireLight.intensity = 6 + 0.64 * sin(t * 14) + 0.57 * cos(t * 7);
  flames.forEach((f, i) => {
    f.scale.y = 0.58 + 0.16 * (i % 3) + 0.19 * sin(t * 8 + i);
    f.position.y = 0.22 + f.scale.y * 0.5;
    f.rotation.z = 0.24 * sin(t * 5 + i);
  });
  let pos = sparks.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, (t * (0.58 + (i % 5) * 0.09) + i * 0.42) % 1.94);
  pos.needsUpdate = true;
  project(rideKind === "cinema" ? age : t);
}
const fill = new T.DirectionalLight(0xffecdb, 1.15);
fill.position.set(-1, 3, -6);
S.add(fill);
function doll(x, c, hair, category) {
  const warm = x > 0,
    cream = "#ffefcb",
    skin = warm ? "#ffbf94" : "#d99065",
    trim = warm ? "#b03059" : "#086678";
  const p = group(x, 0.06, 5),
    body = group(0, 0, 0, p),
    head = group(0, 1.25, 0, body);
  const arms = [],
    legs = [],
    eyes = [],
    tails = [];
  const shadow = ball("#594057", 0, 0.004, 0, 0.39, 0.014, 0.24, p);
  // Coat and ribbed hem
  ball(c, 0, 0.687, 0, 0.302, 0.358, 0.222, body);
  shape(cyl, trim, 0, 0.445, 0, 0.271, 0.075, 0.213, body);
  box(cream, 0, 0.686, -0.219, 0.015, 0.36, 0.018, body);
  for (let y of [0.56, 0.68, 0.8])
    ball("#f0b556", 0.036, y, -0.215, 0.023, 0.023, 0.023, body);
  const scarf = warm ? "#ffd78d" : "#ff925a";
  shape(
    new T.TorusGeometry(0.245, 0.08, 7, 24),
    scarf,
    0,
    0.958,
    0,
    1,
    0.86,
    1,
    body,
  ).rotation.x = pi / 2;
  const tail = group(0.13, 0.95, 0.21, body);
  box(scarf, 0, -0.18, 0, 0.138, 0.4, 0.052, tail);
  box(cream, 0, -0.32, 0.003, 0.141, 0.04, 0.055, tail);
  // Face, bangs and woolly hat
  ball(skin, 0, 0, -0.025, 0.405, 0.386, 0.39, head);
  ball(hair, 0, 0.052, 0.118, 0.442, 0.423, 0.371, head);
  for (let i = -2; i <= 2; i++) {
    let lock = ball(
      hair,
      i * 0.139,
      0.24 - 0.015 * Math.abs(i),
      -0.315 + 0.023 * i * i,
      0.123,
      0.139 + (i === 1 ? 0.05 : 0),
      0.085,
      head,
    );
    lock.rotation.z = 0.55;
  }
  for (const s of [-1, 1]) {
    ball(skin, s * 0.391, -0.058, 0, 0.071, 0.085, 0.06, head);
    ball(hair, s * 0.35, 0.066, -0.151, 0.068, 0.171, 0.121, head);
    let eye = group(s * 0.15, -0.04, -0.385, head);
    eyes.push(eye);
    ball("#301c33", 0, 0, 0, 0.046, 0.067, 0.029, eye);
    ball("!#fffbef", -0.012, 0.026, -0.026, 0.014, 0.015, 0.007, eye);
    ball(
      "#f17b73",
      s * 0.236,
      -0.115,
      -0.319,
      0.061,
      0.025,
      0.017,
      head,
    ).rotation.y = -s * 0.65;
    let arm = group(s * 0.265, 0.856, 0, body);
    arms.push(arm);
    ball(c, 0, -0.156, 0, 0.108, 0.214, 0.119, arm);
    shape(cyl, trim, 0, -0.314, 0, 0.097, 0.065, 0.104, arm);
    ball(skin, 0, -0.391, 0, 0.086, 0.091, 0.092, arm);
    let hip = group(s * 0.135, 0.465, 0, body),
      knee = group(0, -0.184, 0, hip);
    legs.push({ hip, knee });
    ball("#342c50", 0, -0.09, 0, 0.108, 0.16, 0.11, hip);
    ball("#342c50", 0, -0.083, 0, 0.097, 0.138, 0.098, knee);
    ball(trim, 0, -0.183, -0.033, 0.125, 0.096, 0.174, knee);
    ball(cream, 0, -0.237, -0.034, 0.128, 0.048, 0.178, knee);
    box(cream, 0, -0.148, -0.162, 0.109, 0.019, 0.028, knee);
    let pony = group(s * 0.327, -0.032, 0.2, head);
    pony.visible = category === "female";
    tails.push(pony);
    ball(hair, 0, -0.184, 0.038, 0.127, 0.262, 0.14, pony);
    ball(scarf, 0, -0.052, 0, 0.126, 0.062, 0.124, pony);
  }
  shape(
    new T.TorusGeometry(0.058, 0.01, 5, 12, pi),
    "#7f3143",
    0,
    -0.129,
    -0.394,
    1,
    0.66,
    1,
    head,
  ).rotation.z = pi;
  ball(c, 0, 0.344, 0.045, 0.464, 0.305, 0.442, head);
  shape(cyl, trim, 0, 0.292, 0.02, 0.472, 0.118, 0.458, head);
  const ribs = new T.InstancedMesh(sphere, mat[c], 30);
  for (let i = 0; i < 30; i++) {
    const m = new T.Matrix4().makeScale(0.028, 0.065, 0.028);
    m.setPosition(
      0.467 * cos(i * 0.20944),
      0.294,
      0.02 + 0.451 * sin(i * 0.20944),
    );
    ribs.setMatrixAt(i, m);
  }
  head.add(ribs);
  ball(cream, 0, 0.672, 0.062, 0.124, 0.118, 0.12, head);
  ball(scarf, -0.226, 0.302, -0.394, 0.062, 0.064, 0.039, head);
  return {
    shadow,
    p,
    body,
    head,
    eyes,
    arms,
    legs,
    tails,
    tail,
    setCategory(next) {
      this.category = next;
      this.tails.forEach((pony) => (pony.visible = next === "female"));
    },
    phase: 0,
    amount: 0,
  };
}
function animateDoll(a, pace, t, dt, dance) {
  a.amount += (pace - a.amount) * (1 - Math.exp(-13 * dt));
  a.phase += dt * 12 * Math.min(1, a.amount * 1.45);
  let f = a.phase,
    k = a.amount,
    hop = Math.abs(sin(t * 5));
  a.body.position.y = dance
    ? 0.14 * hop
    : 0.012 * sin(t * 2.8) + k * (0.036 * Math.abs(sin(f)) - 0.012);
  a.body.rotation.y = dance ? t * 2.6 : 0.08 * sin(f) * k;
  a.body.rotation.z = dance ? 0.14 * sin(t * 5) : 0.04 * cos(f) * k;
  a.head.rotation.z = 0.044 * sin(t * 1.6) - 0.03 * cos(f) * k;
  a.tail.rotation.x = -0.23 - 0.55 * k + 0.11 * sin(2 * f) * k;
  for (const eye of a.eyes)
    eye.scale.y =
      0.09 +
      0.91 *
        Math.min(
          1,
          Math.abs(((t + (a === dolls[0] ? 0 : 1.4)) % 4.2) - 2) * 13,
        );
  a.legs.forEach(({ hip, knee }, i) => {
    const s = i ? 1 : -1,
      step = sin(f) * s * k;
    hip.rotation.x = step * 0.64 + 0.1 * k;
    knee.rotation.x = -Math.max(0, cos(f) * s) * 0.86 * k;
    a.arms[i].rotation.x = dance ? 0.42 * sin(t * 5) * s : -step * 0.59;
    a.arms[i].rotation.z =
      s * (dance ? 1.26 + 0.38 * hop : 0.205 + 0.035 * sin(t * 3));
    if (a.tails[i])
      a.tails[i].rotation.z =
        s * (0.21 + 0.15 * k * sin(f) + 0.04 * sin(t * 3));
  });
}
let dolls = [
  doll(-0.5, "#24b6be", "#37263c", "male"),
  doll(0.5, "#f35478", "#66312c", "female"),
];
function normalizeCharacterTypes(types) {
  return Array.isArray(types) &&
    types.length === 2 &&
    types.every((type) => type === "male" || type === "female")
    ? [...types]
    : ["male", "female"];
}
function applyCharacterTypes(types) {
  const categories = normalizeCharacterTypes(types);
  dolls.forEach((character, index) => character.setCategory(categories[index]));
  updateCharacterNameLabels();
  return categories;
}
function normalizeCharacterNames(names, types) {
  const categories = normalizeCharacterTypes(types);
  if (!Array.isArray(names) || names.length !== 2)
    return ["Boy", "Girl"];
  return names.map((name, index) => {
    const clean = String(name || "").trim().slice(0, 18);
    return clean || (categories[index] === "male" ? "Boy" : "Girl");
  });
}
function updateCharacterNameLabels() {
  const types = normalizeCharacterTypes([
    $("typeOne")?.value,
    $("typeTwo")?.value,
  ]);
  const labels = ["nameOneLabel", "nameTwoLabel", "typeOneLabel", "typeTwoLabel"];
  if (!$(labels[0])) return;
  $("nameOneLabel").textContent = types[0] === "male" ? "Boy character name" : "Girl character name";
  $("nameTwoLabel").textContent = types[1] === "male" ? "Boy character name" : "Girl character name";
  $("typeOneLabel").textContent = "First character";
  $("typeTwoLabel").textContent = "Second character";
}
// Batch stationary scenery to reduce draw calls on phones.
for (const g of [cube, cone, sphere, cyl])
  for (const m of Object.values(mat)) {
    const list = S.children.filter((o) => o.geometry === g && o.material === m);
    if (list.length < 3) continue;
    const batch = new T.InstancedMesh(g, m, list.length);
    list.forEach((o, i) => {
      o.updateMatrix();
      batch.setMatrixAt(i, o.matrix);
      S.remove(o);
    });
    S.add(batch);
  }
let heart = group(0, 4, -22),
  lanterns = [];
const heartGlow = at(new T.PointLight(0xff75b8, 0, 24), 0, 0, 0, heart);
for (let i = 0; i < 88; i++) {
  let a = (i * pi) / 44,
    x = 2.3 * sin(a) ** 3,
    y = 0.14 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a));
  ball(i % 3 ? pink : gold, x, y, 0, 0.093, 0.093, 0.093, heart);
  light(x, y, 0, 0.63, heart);
}
for (let i = 0; i < 24; i++) {
  let q = group(rand() * 16 - 8, 0, -18 - rand() * 9);
  box(gold, 0, 0, 0, 0.29, 0.44, 0.29, q);
  light(0, 0, 0, 2, q);
  lanterns.push(q);
}
const $ = (id) => document.getElementById(id);
const skyCountdown = $("skyCountdown"),
  skyMessage = $("skyMessage"),
  skyText = $("skyText");
filmPlayer.onerror = () => {
  if (filmPlayer.currentSrc && $("cinemaRoom").open)
    $("filmStatus").textContent = "This browser cannot play the selected video format.";
};
const filmSound = $("filmSound");
function updateFilmSound() {
  const muted = filmPlayer.muted || filmPlayer.volume === 0;
  filmSound.disabled = !data.video;
  filmSound.textContent = muted ? "🔇 Movie sound off" : "🔊 Movie sound on";
  filmSound.setAttribute("aria-pressed", String(!muted));
}
function enableFilmSound() {
  filmPlayer.muted = false;
  if (filmPlayer.volume === 0) filmPlayer.volume = 1;
  updateFilmSound();
}
filmPlayer.addEventListener("volumechange", updateFilmSound);
filmSound.onclick = () => {
  if (filmPlayer.muted || filmPlayer.volume === 0) enableFilmSound();
  else {
    filmPlayer.muted = true;
    updateFilmSound();
  }
};
const songPlayer = $("songPlayer");
const songYoutubeStage = $("songYoutubeStage");
let songAudioContext = null,
  songAnalyser = null,
  songFrequencyData = null,
  songAudioTried = false,
  youtubePlayer = null,
  youtubePlayerReady = false,
  youtubeApiPromise = null,
  youtubeSourceRevision = 0,
  youtubePreviousSample = null,
  songSourceUpdating = false;
songPlayer.onerror = () => {
  if (songPlayer.currentSrc && $("songRoom").open)
    $("songStatus").textContent = "This browser cannot play the selected audio format.";
};
function connectSongAudio() {
  if (!songAnalyser && !songAudioTried) {
    songAudioTried = true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      $("songStatus").textContent = "Song is playing; this browser does not support music-reactive effects.";
      return;
    }
    let source = null;
    try {
      songAudioContext = new AudioContext();
      source = songAudioContext.createMediaElementSource(songPlayer);
      songAnalyser = songAudioContext.createAnalyser();
      songAnalyser.fftSize = 256;
      source.connect(songAnalyser);
      songAnalyser.connect(songAudioContext.destination);
      songFrequencyData = new Uint8Array(songAnalyser.frequencyBinCount);
    } catch (err) {
      songAnalyser = null;
      songFrequencyData = null;
      if (source && songAudioContext) {
        try {
          source.connect(songAudioContext.destination);
        } catch (fallbackError) {
          $("songStatus").textContent = fallbackError.message || "Song audio output could not start.";
          return;
        }
      }
      $("songStatus").textContent = "Song is playing without visual effects: " + (err.message || "audio analysis is unavailable.");
    }
  }
  if (songAudioContext?.state === "suspended")
    songAudioContext.resume().catch((err) => {
      $("songStatus").textContent = err.message || "Could not enable music-reactive effects.";
    });
  if (songAnalyser) $("songStatus").textContent = "Now playing • dance floor lights react to the beat.";
}
songPlayer.addEventListener("play", connectSongAudio);
let data = { names: $("names").value, note: note.value, photos: [], hallPhotos: [], hallVersion: "", characterTypes: ["male", "female"], characterNames: ["Boy", "Girl"], video: "", filmVersion: "", song: "", songVersion: "" },
  online =
    location.protocol.startsWith("http") &&
    !new URLSearchParams(location.search).has("solo"),
  ws,
  id = 0,
  paired = false,
  peer = null,
  ready = false,
  finish = 0,
  stage = 0,
  keys = {},
  dx = 0,
  dz = 0,
  pendingFilmState = null,
  pendingSongState = null,
  latestFilmPlayback = null,
  latestSongPlayback = null,
  lastRemotePlayAttempt = "",
  lastRemoteSongAttempt = "",
  filmVersionLoadAttempt = "",
  hallVersionLoadAttempt = "",
  songVersionLoadAttempt = "";
function renderHallPhotos() {
  const photos = data.hallPhotos || [];
  hallFrames.forEach((material, index) => {
    const texture = photos[index]
      ? new T.TextureLoader().load(photos[index])
      : hallPlaceholderTextures[index];
    if (material.map && material.map !== texture) material.map.dispose();
    material.map = texture;
    material.color.set(0xffffff);
    material.needsUpdate = true;
  });
}
function setFilmSource(src) {
  filmPlayer.pause();
  filmPlayer.removeAttribute("src");
  if (src) filmPlayer.src = src;
  filmPlayer.load();
  updateFilmSound();
}
function queueFilmPlayback() {
  if (!online || !roomId || !data.filmVersion || !data.video || filmPreview || filmPlayer.readyState < 1)
    return;
  pendingFilmState = {
    version: data.filmVersion,
    time: filmPlayer.currentTime,
    playing: !filmPlayer.paused,
  };
}
function applyFilmPlayback(state, serverNow) {
  latestFilmPlayback = { state, serverNow };
  if (
    !state ||
    state.version !== data.filmVersion ||
    state.by === id ||
    !data.video ||
    filmPlayer.readyState < 1
  )
    return;
  const target = Math.max(
      0,
      state.time + (state.playing ? Math.max(0, serverNow - state.at) / 1000 : 0),
    ),
    drift = target - filmPlayer.currentTime,
    key = state.at + ":" + state.by + ":" + state.version;
  if (Math.abs(drift) > 1.25) filmPlayer.currentTime = target;
  if (state.playing && filmPlayer.paused && lastRemotePlayAttempt !== key) {
    lastRemotePlayAttempt = key;
    filmPlayer.play().catch(() => {
      $("filmStatus").textContent =
        "Open Cinema film and tap Play to join the shared movie with sound.";
      tell("Open Cinema film and tap Play to join the shared movie.");
    });
  } else if (!state.playing && !filmPlayer.paused) {
    filmPlayer.pause();
  }
}
for (const event of ["play", "pause", "seeked"])
  filmPlayer.addEventListener(event, queueFilmPlayback);
filmPlayer.addEventListener("loadedmetadata", () => {
  if (latestFilmPlayback)
    applyFilmPlayback(latestFilmPlayback.state, latestFilmPlayback.serverNow);
});
function youtubeVideoId(value) {
  const saved = /^youtube:([A-Za-z0-9_-]{11})$/.exec(value || "");
  if (saved) return saved[1];
  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }
  if (!["http:", "https:"].includes(url.protocol)) return "";
  const host = url.hostname.toLowerCase();
  let id = "";
  if (host === "youtu.be" || host === "www.youtu.be") {
    id = url.pathname.split("/").filter(Boolean)[0] || "";
  } else if (
    ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)
  ) {
    if (url.pathname === "/watch") id = url.searchParams.get("v") || "";
    else id = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/)?.[1] || "";
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
}
function ensureYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => {
      if (window.YT?.Player) resolve(window.YT);
      else reject(Error("YouTube's embedded player could not start."));
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      youtubeApiPromise = null;
      reject(Error("Could not load YouTube's player. Check your connection or content blocker."));
    };
    document.head.append(script);
  });
  return youtubeApiPromise;
}
function showYouTubeSong(videoId) {
  const revision = ++youtubeSourceRevision;
  youtubePreviousSample = null;
  songPlayer.hidden = true;
  songYoutubeStage.hidden = false;
  const onStateChange = (event) => {
    const activeId = youtubePlayerReady ? youtubeVideoId(youtubePlayer.getVideoUrl()) : "";
    if (!youtubeVideoId(data.song) || activeId !== youtubeVideoId(data.song)) return;
    if (event.data === 5 && latestSongPlayback)
      applySongPlayback(latestSongPlayback.state, latestSongPlayback.serverNow);
    if ([1, 2, 0].includes(event.data)) queueSongPlayback();
  };
  const onError = (event) => {
    const message = [101, 150].includes(event.data)
      ? "This YouTube video does not allow embedding. Try another video."
      : event.data === 100
        ? "This YouTube video is private, removed, or unavailable."
        : event.data === 5
          ? "This browser could not play the YouTube video format. Try another video or browser."
          : event.data === 153
            ? "YouTube could not identify this embedded player. Reload the page and try again."
            : "YouTube could not play this video (error " + event.data + ").";
    $("songStatus").textContent = message;
  };
  ensureYouTubeApi()
    .then((YT) => {
      if (revision !== youtubeSourceRevision || youtubeVideoId(data.song) !== videoId) return;
      if (youtubePlayerReady && youtubePlayer) {
        songSourceUpdating = true;
        try {
          youtubePlayer.cueVideoById(videoId);
        } finally {
          songSourceUpdating = false;
        }
        return;
      }
      if (youtubePlayer) return;
      youtubePlayer = new YT.Player("songYoutube", {
        width: "100%",
        height: "100%",
        videoId,
        playerVars: { enablejsapi: 1, origin: location.origin, playsinline: 1 },
        events: {
          onReady(event) {
            youtubePlayer = event.target;
            youtubePlayerReady = true;
            const currentVideoId = youtubeVideoId(data.song);
            if (currentVideoId && currentVideoId !== videoId)
              youtubePlayer.cueVideoById(currentVideoId);
            if (latestSongPlayback)
              applySongPlayback(latestSongPlayback.state, latestSongPlayback.serverNow);
          },
          onStateChange,
          onError,
          onAutoplayBlocked() {
            $("songStatus").textContent =
              "Tap Play song or the YouTube player's Play button to join the shared music.";
            tell("Tap Play song or YouTube's Play button to hear the shared music.");
          },
        },
      });
    })
    .catch((err) => {
      if (revision === youtubeSourceRevision)
        $("songStatus").textContent = err.message || "Could not load YouTube's player.";
    });
}
function setSongSource(src) {
  songSourceUpdating = true;
  try {
    songPlayer.pause();
    songPlayer.removeAttribute("src");
    songPlayer.load();
    const videoId = youtubeVideoId(src);
    if (videoId) {
      showYouTubeSong(videoId);
      return;
    }
    youtubeSourceRevision++;
    youtubePreviousSample = null;
    if (youtubePlayerReady && youtubePlayer) youtubePlayer.pauseVideo();
    songYoutubeStage.hidden = true;
    songPlayer.hidden = false;
    if (src) songPlayer.src = src;
    songPlayer.load();
  } finally {
    songSourceUpdating = false;
  }
}
// A paired action starts only after the second player accepts.
const verbs = {
  hands: "Hold hands",
  hug: "Hug",
  dance: "Dance",
  ring: "Propose",
  swing: "Ride the swing",
  fire: "Sit by the bonfire",
  cinema: "Watch the film",
  wheel: "Ride the wheel",
};
let cinemaView = "fpp",
  galleryIntroAt = 0;
const galleryCameraFrom = new T.Vector3(0, 3.15, 10.6),
  galleryLookFrom = new T.Vector3(0, 2.15, 18.2),
  galleryCameraTarget = new T.Vector3(),
  galleryLookTarget = new T.Vector3(),
  galleryLookCurrent = new T.Vector3();
let pair = null,
  invite = null,
  begin = 0,
  info = "",
  until = 0;
const ui = $("together"),
  menu = $("choices"),
  requestBox = $("requestBox");
const jewel = group(0, 0, 0);
shape(new T.TorusGeometry(0.094, 0.018, 8, 24), gold, 0, 0, 0, 1, 1, 1, jewel);
shape(new T.OctahedronGeometry(0.065), "!#9af9ff", 0, 0.107, 0, 1, 1, 1, jewel);
light(0, 0.09, 0, 0.58, jewel);
jewel.visible = false;
const trips = {
  swing: [-8, 14, "Ride the swing"],
  fire: [8, 14, "Sit by the fire"],
  cinema: [-10.5, -5.8, "Watch the film"],
  wheel: [10.5, -9.4, "Ride the wheel"],
};
const rideTitles = {
  swing: "PINK BEACH SWING",
  fire: "MOONLIT BONFIRE",
  cinema: "OPEN-AIR CINEMA",
  wheel: "MOONBLOOM FERRIS WHEEL",
};
const tour = $("tour");
function board(kind) {
  if (pair || invite || finish || ready) return;
  if (online && !paired) return tell("Waiting for player 2");
  if (online) send({ ask: kind });
  else receive({ start: { lead: 0, kind } });
}
$("explore").onclick = () => {
  menu.hidden = true;
  tour.showModal();
};
for (const b of tour.querySelectorAll("button"))
  b.onclick = () => {
    tour.close();
    const k = b.dataset.trip;
    if (!k || invite || pair) return;
    if (trips[k]) return board(k);
    const a = dolls[id];
    if (k === "gallery") {
      a.p.position.set(0, 0.06, 14.8);
      a.p.rotation.y = pi;
      home();
      yaw = pi;
      pitch = 0.2;
      radius = 6.1;
      galleryIntroAt = performance.now();
      document.body.classList.add("gallery-intro");
      $("galleryTitle").setAttribute("aria-hidden", "false");
    } else if (k === "dancefloor") {
      a.p.position.set(12, 0.06, 2.45);
      a.p.rotation.y = 0;
      home();
      yaw = 0;
    } else if (k === "beach") {
      a.p.position.set(id ? 6.5 : -6.5, 0.06, 20);
      a.p.rotation.y = 0;
      home();
      yaw = 0;
    } else {
      a.p.position.set(id ? 0.54 : -0.54, 0.06, 5);
      a.p.rotation.y = 0;
      home();
    }
    if (!online) {
      side = 1;
      dolls[1].p.position.set(
        k === "dancefloor" ? 12.54 : 0.54,
        0.06,
        a.p.position.z,
      );
    }
  };
function nearby() {
  const v = dolls[id].p.position;
  if (Math.hypot(v.x - 12, v.z - 1.65) < 2.25) return "music";
  return Object.keys(trips).find(
    (k) => Math.hypot(v.x - trips[k][0], v.z - trips[k][1]) < 2.15,
  );
}
const rideAnchor = new T.Vector3();
function ridePose(kind, t) {
  let rot = pi;
  if (kind === "wheel") rideAnchor.copy(cars[0].position);
  if (kind === "swing") swingSeat.getWorldPosition(rideAnchor);
  if (kind === "fire") rideAnchor.set(8, 0.51, 15.48);
  if (kind === "cinema") {
    rideAnchor.set(-10.5, 0.47, -7);
    rot = 0;
  }
  dolls.forEach((a, i) => {
    a.shadow.visible = false;
    a.p.position.copy(rideAnchor);
    a.p.position.x += i ? 0.504 : -0.504;
    a.p.position.y -= 0.354;
    if (kind === "wheel") a.p.position.z += 0.095;
    a.p.rotation.y = rot;
    a.body.rotation.y = 0;
    a.body.rotation.x = kind === "swing" ? swing.rotation.x * 0.31 : 0;
    a.head.rotation.x = kind === "cinema" ? 0.13 : kind === "fire" ? -0.16 : 0;
    a.legs.forEach(({ hip, knee }, n) => {
      hip.rotation.x = 1.53;
      knee.rotation.x = -1.42 + 0.15 * sin(2.8 * t + i + n);
      a.arms[n].rotation.set(0.86, 0, (n ? 1 : -1) * 0.19);
    });
  });
}
function rideCam(kind) {
  const portrait = cam.aspect < 0.85;
  let target = rideAnchor.clone(),
    d = portrait ? 6.7 : 4.9;
  target.y += 0.62;
  if (kind === "cinema") {
    target.set(-10.5, 2.08, -10.05);
    d = 6.45;
  }
  if (kind === "fire") {
    target.z += 0.62;
    target.y -= 0.09;
  }
  if (kind === "swing") {
    target.z = 16;
    target.y = 1.62;
    d = portrait ? 7.2 : 5.65;
  }
  cam.position
    .copy(target)
    .add(new T.Vector3(sin(yaw) * d, Math.max(0.58, d * pitch), cos(yaw) * d));
  cam.lookAt(target);
  sky.position.copy(cam.position);
}
function tell(msg) {
  info = msg;
  until = performance.now() + 2600;
}
function clearPair() {
  if (pair && trips[pair.kind]) {
    const [x, z] = trips[pair.kind];
    home();
    side = 1;
    dolls.forEach((a, i) => {
      a.p.position.set(x + (i ? 0.52 : -0.52), 0.06, z);
      a.p.rotation.set(0, 0, 0);
    });
    if (online && paired) {
      peer = [x + (id ? -0.52 : 0.52), z, 0, false];
      send({ pos: [x + (id ? 0.52 : -0.52), z, 0, false] });
    }
  }
  pair = invite = null;
  menu.hidden = requestBox.hidden = true;
  ui.textContent = "♡ Together";
  jewel.visible = false;
  dolls.forEach((a) => {
    a.shadow.visible = true;
    a.body.rotation.x = 0;
    a.head.rotation.x = 0;
    a.head.position.x = 0;
    a.arms.forEach((b) => (b.scale.y = 1));
  });
}
function leave() {
  clearPair();
  send({ stop: true });
}
function receive(m) {
  if (m.stop) {
    clearPair();
    return;
  }
  if (m.invite) {
    if (lobby.open && roomId) {
      lobby.close();
      document.body.classList.remove("hall");
    }
    if (tour.open) tour.close();
    invite = m.invite;
    menu.hidden = true;
    if (invite.lead !== id) {
      requestBox.hidden = false;
      $("question").textContent = verbs[invite.kind] + " together?";
    } else ui.textContent = "Cancel invite";
  }
  if (m.start) {
    clearPair();
    pair = m.start;
    if (pair.kind === "cinema") { cinemaView = "fpp"; $("cinemaMode").textContent = "Switch to TPP"; }
    begin = performance.now();
    ui.textContent = "✕ Stop";
    yaw = 0;
    pitch = 0.14;
    radius = 4.55;
    if (pair.kind === "fire") {
      pitch = 0.25;
      yaw = 0.22;
    }
    if (pair.kind === "cinema") pitch = 0.128;
    if (pair.kind === "hands") dolls[pair.lead].p.rotation.y = 0;
  }
}
ui.onclick = () => {
  if (pair || invite) return leave();
  if (online && !paired) return tell("Waiting for player 2");
  if (
    online &&
    (!peer ||
      Math.hypot(
        peer[0] - dolls[id].p.position.x,
        peer[1] - dolls[id].p.position.z,
      ) > 3.2)
  )
    return tell("Move closer to each other");
  menu.hidden = !menu.hidden;
};
$("accept").onclick = () => send({ accept: true });
$("decline").onclick = leave;
for (const b of menu.querySelectorAll("button"))
  b.onclick = () => {
    const kind = b.dataset.kind;
    menu.hidden = true;
    if (online) send({ ask: kind });
    else {
      const v = dolls[id].p.position;
      receive({ start: { lead: id, kind, x: v.x, z: v.z } });
    }
  };
addEventListener("keydown", (e) => {
  if (lobby.open || panel.open || tour.open || $("chatRoom").open || e.repeat)
    return;
  if (e.code === "KeyM" && !$("explore").disabled) $("explore").click();
  if (e.code === "KeyT" && !ui.disabled) ui.click();
  if (e.code === "Escape") leave();
});
function pose(t, ms) {
  if (!pair) return;
  if (trips[pair.kind]) return ridePose(pair.kind, t);
  const { lead, kind, x, z } = pair,
    age = (ms - begin) / 1000;
  const leader = dolls[lead],
    partner = dolls[1 - lead];
  if (kind === "hands") {
    const rot = leader.p.rotation.y,
      s = lead ? -1 : 1;
    partner.p.rotation.y = rot;
    partner.p.position.set(
      leader.p.position.x + s * 1.01 * cos(rot),
      0.06,
      leader.p.position.z - s * 1.01 * sin(rot),
    );
    dolls.forEach((a, i) => {
      a.body.rotation.y = a.body.rotation.z = 0;
      a.body.position.y = 0.018 * Math.abs(sin(t * 10));
      a.arms[1 - i].rotation.set(0.14, 0, (i ? -1 : 1) * 0.655);
    });
    return;
  }
  const ease = (a) => 0.5 - 0.5 * cos(pi * T.MathUtils.clamp(a, 0, 1));
  const u = ease(age * 1.65),
    dance = kind === "dance",
    hug = kind === "hug";
  const turn = dance ? 0.88 * age : 0,
    beat = sin(4 * age);
  const gap = dance ? 0.65 + 0.08 * beat : hug ? 0.74 - 0.445 * u : 0.69;
  for (let i = 0; i < 2; i++) {
    const a = dolls[i],
      s = i ? 1 : -1;
    a.p.position.set(x + s * cos(turn) * gap, 0.06, z - s * sin(turn) * gap);
    a.p.rotation.y = turn + (s * pi) / 2;
    a.body.rotation.y = 0;
    if (hug) {
      a.head.position.x = 0.29 * u;
      a.head.rotation.z = 0.12 * u;
      a.body.rotation.x = -0.055 * u;
      a.arms.forEach((arm, j) => {
        arm.scale.y = 1 + 0.31 * u;
        arm.rotation.set((i ? 1.3 : 1.71) * u, 0, (j ? 1 : -1) * 0.22);
      });
    } else if (dance) {
      a.body.position.y = 0.065 * Math.abs(beat);
      a.body.rotation.z = s * 0.115 * beat;
      a.head.rotation.z = -s * 0.12 * beat;
      a.arms.forEach((arm, j) =>
        arm.rotation.set(
          j === i ? 1.4 : 1.94,
          0,
          (j ? 1 : -1) * (0.64 + 0.34 * beat),
        ),
      );
      a.legs.forEach(({ hip, knee }, j) => {
        hip.rotation.x = (j ? 1 : -1) * beat * 0.4;
        knee.rotation.x = -0.36 * Math.max(0, (j ? 1 : -1) * beat);
      });
    } else if (i === lead) {
      a.body.position.y = -0.204 * u;
      a.legs[0].hip.rotation.x = 1.46 * u;
      a.legs[0].knee.rotation.x = -1.55 * u;
      a.legs[1].hip.rotation.x = -0.19 * u;
      a.legs[1].knee.rotation.x = -1.35 * u;
      a.head.rotation.x = 0.25 * u;
      a.arms.forEach((arm, j) =>
        arm.rotation.set(1.89 * u, 0, (j ? -0.405 : 0.405) * u),
      );
      jewel.position.set(x + s * 0.235, 0.951, z + 0.06);
      jewel.visible = true;
      jewel.scale.setScalar(u);
      jewel.rotation.y = 0.5 * sin(age * 2);
    } else {
      a.head.rotation.x = -0.18 * u;
      a.arms.forEach((arm, j) =>
        arm.rotation.set(2.24 * u, 0, (j ? -0.47 : 0.47) * u),
      );
    }
  }
}
function show(l, t, msg, pic, callback, variant = "") {
  edit.hidden = true;
  view.hidden = false;
  panel.classList.toggle("letter", variant === "letter");
  next.textContent =
    variant === "letter" ? "Continue our story →" : "Continue";
  label.textContent = l;
  titleText.textContent = t;
  copy.textContent = msg;
  photo.hidden = !pic;
  if (pic) photo.src = pic;
  next.onclick = () => {
    panel.close();
    callback?.();
  };
  panel.showModal();
}
let roomId = "",
  version = "",
  joined = false,
  playerNames = ["You", "Me"],
  latestPos = [-0.5, 5, 0, false],
  lastAction = "",
  claimToken = new URLSearchParams(location.search).get("invite"),
  running = false;
const lobby = $("lobby"),
  errorText = $("problem"),
  commands = [];
let chatTimer = null,
  chatRenderedId = 0,
  chatUnread = 0;
function report(e) {
  errorText.textContent = e.message || String(e);
}
async function call(op, values = {}, timeout = 14000) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Moon": "1" },
    body: JSON.stringify({ id: roomId, op, ...values }),
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("Please reload and sign in again.");
  const m = await res.json();
  if (!res.ok) throw Error(m.error || "Connection error");
  return m;
}
function loadSharedFilm(version) {
  const room = roomId;
  filmVersionLoadAttempt = version;
  call("film-load", {}, 120000)
    .then((saved) => {
      if (roomId !== room || saved.version !== version) return;
      data = { ...data, video: saved.video || "", filmVersion: saved.version };
      setFilmSource(data.video);
    })
    .catch((err) => {
      $("filmStatus").textContent = err.message || "Could not load the shared movie.";
    });
}
function loadSharedHall(version) {
  const room = roomId;
  hallVersionLoadAttempt = version;
  call("hall-load")
    .then((saved) => {
      if (roomId !== room || saved.version !== version) return;
      data = {
        ...data,
        hallPhotos: saved.photos || [],
        hallVersion: saved.version,
      };
      renderHallPhotos();
      if ($("memoryRoom").open) renderMemoryRoom(data.hallPhotos);
    })
    .catch((err) => {
      $("memoryStatus").textContent = err.message || "Could not load shared photos.";
    });
}
function loadSharedSong(version) {
  const room = roomId;
  songVersionLoadAttempt = version;
  call("song-load", {}, 60000)
    .then((saved) => {
      if (roomId !== room || saved.version !== version) return;
      data = {
        ...data,
        song: saved.song || "",
        songVersion: saved.version,
      };
      setSongSource(data.song);
      if ($("songRoom").open)
        $("songStatus").textContent = data.song
          ? "A new shared song is ready. Press Play song to listen."
          : "The shared song was cleared.";
    })
    .catch((err) => {
      $("songStatus").textContent = err.message || "Could not load the shared song.";
    });
}
function queueSongPlayback() {
  const youtube = youtubeVideoId(data.song);
  if (
    songSourceUpdating ||
    !online ||
    !roomId ||
    !data.songVersion ||
    !data.song ||
    songPreview
  )
    return;
  if (youtube) {
    if (
      !youtubePlayerReady ||
      youtubeVideoId(data.song) !== youtube ||
      youtubeVideoId(youtubePlayer.getVideoUrl()) !== youtube
    )
      return;
    pendingSongState = {
      version: data.songVersion,
      time: youtubePlayer.getCurrentTime(),
      playing: youtubePlayer.getPlayerState() === 1,
    };
    return;
  }
  if (songPlayer.src !== data.song || songPlayer.readyState < 1) return;
  pendingSongState = {
    version: data.songVersion,
    time: songPlayer.currentTime,
    playing: !songPlayer.paused,
  };
}
function applySongPlayback(state, serverNow) {
  latestSongPlayback = { state, serverNow };
  const youtube = youtubeVideoId(data.song);
  if (
    !state ||
    state.version !== data.songVersion ||
    state.by === id ||
    !data.song ||
    (youtube
      ? !youtubePlayerReady || youtubeVideoId(youtubePlayer.getVideoUrl()) !== youtube
      : songPlayer.readyState < 1)
  )
    return;
  const currentTime = youtube ? youtubePlayer.getCurrentTime() : songPlayer.currentTime;
  const target = Math.max(
      0,
      state.time + (state.playing ? Math.max(0, serverNow - state.at) / 1000 : 0),
    ),
    drift = target - currentTime,
    key = state.at + ":" + state.by + ":" + state.version;
  if (youtube) {
    const playing = youtubePlayer.getPlayerState() === 1;
    if (state.playing) {
      if (Math.abs(drift) > 1.25) youtubePlayer.seekTo(target, true);
      if (!playing && lastRemoteSongAttempt !== key) {
        lastRemoteSongAttempt = key;
        youtubePlayer.playVideo();
      }
    } else if (Math.abs(drift) > 1.25) {
      youtubePlayer.cueVideoById({videoId: youtube, startSeconds: target});
    } else if (playing) {
      youtubePlayer.pauseVideo();
    }
    return;
  }
  if (Math.abs(drift) > 1.25) songPlayer.currentTime = target;
  if (state.playing && songPlayer.paused && lastRemoteSongAttempt !== key) {
    lastRemoteSongAttempt = key;
    songPlayer.play().catch(() => {
      $("songStatus").textContent =
        "Open the sound box and tap Play song to join the shared music.";
      tell("Open the sound box and tap Play song to join the shared music.");
    });
  } else if (!state.playing && !songPlayer.paused) {
    songPlayer.pause();
  }
}
for (const event of ["play", "pause", "seeked"])
  songPlayer.addEventListener(event, queueSongPlayback);
songPlayer.addEventListener("loadedmetadata", () => {
  if (latestSongPlayback)
    applySongPlayback(latestSongPlayback.state, latestSongPlayback.serverNow);
});
// The YouTube IFrame API has no seek event, so detect jumps in its current time.
setInterval(() => {
  if (!youtubeVideoId(data.song) || !youtubePlayerReady) return;
  if (youtubeVideoId(youtubePlayer.getVideoUrl()) !== youtubeVideoId(data.song)) return;
  const state = youtubePlayer.getPlayerState();
  if (state !== 1 && state !== 2) return;
  const now = performance.now(),
    time = youtubePlayer.getCurrentTime(),
    previous = youtubePreviousSample;
  if (previous && previous.state === state && now - previous.at <= 1200) {
    const expected = previous.time + (state === 1 ? (now - previous.at) / 1000 : 0);
    if (Math.abs(time - expected) > 1.25) queueSongPlayback();
  }
  youtubePreviousSample = { state, time, at: now };
}, 400);
function page(box, title) {
  for (const s of ["authBox", "signBox", "accountBox", "roomBox"])
    $(s).hidden = s !== box;
  $("lTitle").textContent = title;
  errorText.textContent = "";
  if (!lobby.open) lobby.showModal();
}
function bind(name, event, fn) {
  $(name).addEventListener(event, async (e) => {
    e.preventDefault();
    const btn = e.submitter || e.currentTarget;
    btn.disabled = true;
    errorText.textContent = "";
    try {
      await fn(e);
    } catch (err) {
      report(err);
    } finally {
      btn.disabled = false;
    }
  });
}
async function list() {
  const m = await call("list");
  if (m.auth === "local") {
    page("authBox", "Welcome to Moonbloom");
    $("googleLogin").hidden = !m.google;
    $("googleLogin").href =
      "/auth/google" +
      (claimToken ? "?invite=" + encodeURIComponent(claimToken) : "");
    return;
  }
  if (m.local)
    $("logout").onclick = async (e) => {
      e.preventDefault();
      await call("logout");
      location.href = "/";
    };
  page("accountBox", m.name ? "My islands" : "Choose your name");
  $("nickname").value = m.name;
  $("characterCategory").value = m.characterCategory || "male";
  $("myList").hidden = !m.name;
  $("claim").hidden = !claimToken;
  $("roomRows").replaceChildren();
  for (const row of m.rooms) {
    const b = document.createElement("button"),
      tag = document.createElement("span");
    b.textContent = row.title;
    tag.textContent = row.own ? "Owner →" : "Guest →";
    b.append(tag);
    b.onclick = () => openRoom(row.id).catch(report);
    $("roomRows").append(b);
  }
}
function updateRoom(m) {
  id = m.seat;
  const categories = normalizeCharacterTypes(m.data.characterTypes);
  const characterNames = normalizeCharacterNames(m.data.characterNames, categories);
  data = {
    ...m.data,
    hallPhotos: m.data.hallPhotos || [],
    characterTypes: categories,
    characterNames,
    video: m.data.video || "",
    filmVersion: m.data.filmVersion || "",
    hallVersion: m.data.hallVersion || "",
    songVersion: m.data.songVersion || "",
    song: data.song || "",
  };
  playerNames = characterNames;
  applyCharacterTypes(categories);
  renderHallPhotos();
  setFilmSource(data.video);
  version = m.version;
  joined = m.joined;
  playerNames = m.players;
  $("setup").hidden = !!id;
  $("deleteRoom").hidden = !!id;
  $("sharePane").hidden = !!(joined || id);
  $("shareUrl").value = m.token ? location.origin + "/?invite=" + m.token : "";
  $("people").textContent = joined
    ? m.players.join("  ♡  ")
    : "Your island is ready. Invite a second player.";
  $("lTitle").textContent = data.names;
  $("chatButton").hidden = !m.joined;
}
async function openRoom(key) {
  const m = await call("load", { id: key }, 120000);
  roomId = key;
  data = { ...data, song: "" };
  setSongSource("");
  page("roomBox", m.data.names);
  updateRoom(m);
  if (!running) {
    dolls[id].p.position.set(id ? 0.52 : -0.52, 0.06, 5);
    latestPos = [id ? 0.52 : -0.52, 5, 0, false];
    running = true;
    poll();
  }
  chatRenderedId = 0;
  chatUnread = 0;
  $("chatMessages").replaceChildren();
  $("chatBadge").hidden = true;
  if (chatTimer) clearInterval(chatTimer);
  chatTimer = setInterval(syncChat, 2000);
  syncChat();
}
async function syncChat() {
  if (!roomId || !joined) return;
  try {
    const m = await call("chat-load");
    const log = $("chatMessages");
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    let added = 0;
    for (const message of m.messages) {
      if (message.id <= chatRenderedId) continue;
      chatRenderedId = Math.max(chatRenderedId, message.id);
      const item = document.createElement("div");
      item.className = "chatMessage" + (message.mine ? " mine" : "");
      const name = document.createElement("small");
      name.textContent = message.nickname || "Partner";
      const text = document.createElement("p");
      text.textContent = message.text;
      item.append(name, text);
      log.append(item);
      added++;
      if (!message.mine && !$("chatRoom").open) chatUnread++;
    }
    if (added) {
      const badge = $("chatBadge");
      badge.textContent = String(chatUnread);
      badge.hidden = chatUnread === 0 || $("chatRoom").open;
      if (atBottom || $("chatRoom").open)
        log.scrollTop = log.scrollHeight;
    }
  } catch {
    // The next chat poll will retry.
  }
}
$("chatButton").onclick = () => {
  reset();
  chatUnread = 0;
  $("chatBadge").hidden = true;
  if (!$("chatRoom").open) $("chatRoom").showModal();
  syncChat();
};
$("chatClose").onclick = () => $("chatRoom").close();
$("chatRoom").onclose = reset;
bind("chatForm", "submit", async () => {
  const input = $("chatInput");
  await call("chat-send", { text: input.value });
  input.value = "";
  await syncChat();
});
bind("localLogin", "submit", async (e) => {
  await call(e.submitter?.value || "login", {
    user: $("username").value,
    pass: $("password").value,
  });
  $("password").value = "";
  await list();
});
bind("nickForm", "submit", async () => {
  await call("profile", {
    name: $("nickname").value,
    category: $("characterCategory").value,
  });
  await list();
});
bind("newRoom", "submit", async () => {
  const m = await call("create", { title: $("islandTitle").value });
  await openRoom(m.id);
});
async function claimRoom(token) {
  const m = await call("join", { token });
  if (m.pending) {
    report("Request sent. Waiting for owner approval…");
    const timer = setInterval(async () => {
      try {
        const r = await call("list");
        const room = r.rooms?.find((x) => !x.own && x.id === m.id);
        if (room) {
          clearInterval(timer);
          claimToken = null;
          history.replaceState(null, "", "/");
          await openRoom(room.id);
        }
      } catch (e) {
        clearInterval(timer);
        report(e);
      }
    }, 2000);
    setTimeout(() => clearInterval(timer), 120000);
    return;
  }
  claimToken = null;
  history.replaceState(null, "", "/");
  await openRoom(m.id);
}
bind("approve", "click", async () => {
  await call("decide", { accept: true });
  await openRoom(roomId);
  $("approval").hidden = true;
});
bind("reject", "click", async () => {
  await call("decide", { accept: false });
  $("approval").hidden = true;
});
bind("claim", "click", () => claimRoom(claimToken));
bind("pasteInvite", "click", () => {
  const s = prompt("Paste your Moonbloom invitation link");
  if (s) return claimRoom(new URL(s).searchParams.get("invite"));
});
bind("roomButton", "click", () => openRoom(roomId));
bind("renew", "click", async () => {
  await call("link");
  await openRoom(roomId);
});
bind("copyInvite", "click", async () => {
  const input = $("shareUrl");
  if (!input.value) throw Error("Replace the expired link first.");
  try {
    await navigator.clipboard.writeText(input.value);
    report("Invitation copied.");
  } catch {
    input.select();
    report("Select and copy the invitation link.");
  }
});
$("enter").onclick = () => {
  document.body.classList.remove("hall");
  lobby.close();
  reset();
};
$("returnList").onclick = () => (location.href = "/");
bind("deleteRoom", "click", async () => {
  if (confirm("Delete this island, its photos and letter for both players?")) {
    await call("remove");
    location.href = "/";
  }
});
lobby.oncancel = (e) => {
  if (!roomId) e.preventDefault();
  else document.body.classList.remove("hall");
};
function send(o) {
  if (!online || !running) return;
  if (o.pos) latestPos = o.pos;
  else commands.push(o);
}
async function poll() {
  if (!running) return;
  let wait = paired ? 100 : 650;
  try {
    const cmd = commands[0],
      film = pendingFilmState,
      music = pendingSongState,
      m = await call("sync", { cmd, pos: latestPos, film, music });
    if (cmd) commands.shift();
    if (film && pendingFilmState === film) pendingFilmState = null;
    if (music && pendingSongState === music) pendingSongState = null;
    paired = m.live;
    peer = m.other;
    if (!id && !m.joined) {
      const r = await call("approval");
      $("approval").hidden = !r.pending;
      $("pendingName").textContent = r.pending
        ? r.pending + " requests to join."
        : "";
    } else $("approval").hidden = true;
    statusLine.textContent = paired ? "TOGETHER • 2/2" : "WAITING • 1/2";
    if (m.version !== version || joined !== m.joined)
      updateRoom(await call("load", {}, 120000));
    if (
      m.filmVersion &&
      m.filmVersion !== data.filmVersion &&
      filmVersionLoadAttempt !== m.filmVersion
    ) {
      loadSharedFilm(m.filmVersion);
    }
    if (
      m.hallVersion &&
      m.hallVersion !== data.hallVersion &&
      hallVersionLoadAttempt !== m.hallVersion
    ) {
      loadSharedHall(m.hallVersion);
    }
    if (
      m.songVersion &&
      m.songVersion !== data.songVersion &&
      songVersionLoadAttempt !== m.songVersion
    ) {
      loadSharedSong(m.songVersion);
    }
    if (m.playback) applyFilmPlayback(m.playback, m.now);
    if (m.songPlayback) applySongPlayback(m.songPlayback, m.now);
    const a = m.a,
      key = a ? a.type + a.at : "";
    if (key !== lastAction) {
      lastAction = key;
      if (a?.type === "invite") receive({ invite: a });
      else if (a?.type === "start") {
        receive({ start: a });
        begin -= m.now - a.at;
      } else if (a?.type === "go") {
        clearPair();
        finish = performance.now() - (m.now - a.at);
        ready = false;
        stage = 0;
      } else {
        clearPair();
        ready = !!a && a.lead === id;
      }
    }
    if (!paired || (cmd?.ready && !a)) ready = false;
  } catch (e) {
    statusLine.textContent = "RECONNECTING";
    wait = 2000;
    if (e.message === "Room unavailable.") {
      running = false;
      location.href = "/";
      return;
    }
  }
  setTimeout(poll, commands.length ? 15 : wait);
}
function tags() {
  for (let i = 0; i < 2; i++) {
    const el = $("tag" + i),
      a = dolls[i],
      p = a.p.position.clone();
    p.y += 2.18;
    p.project(cam);
    el.hidden =
      !a.p.visible ||
      lobby.open ||
      !!pair ||
      !!finish ||
      Math.abs(p.z) > 1 ||
      Math.abs(p.x) > 0.99 ||
      Math.abs(p.y) > 0.98;
    if (!el.hidden) {
      el.textContent = playerNames[i];
      el.style.left = (1 + p.x) * 50 + "%";
      el.style.top = (1 - p.y) * 50 + "%";
    }
  }
}
if (online) {
  document.body.classList.add("hall");
  page(null, "Opening your island…");
  list().catch(report);
} else {
  $("roomButton").hidden = true;
  try {
    const saved = JSON.parse(localStorage.getItem("moonbloom05"));
    if (saved) {
      data = { ...saved.data, hallPhotos: saved.data.hallPhotos || [], characterTypes: normalizeCharacterTypes(saved.data.characterTypes), video: "", song: "" };
      playerNames = saved.playerNames || ["You", "Me"];
      data.characterNames = normalizeCharacterNames(
        saved.characterNames || saved.playerNames,
        data.characterTypes,
      );
      applyCharacterTypes(data.characterTypes);
    }
  } catch {}
  renderHallPhotos();
  localMedia("film").then((video) => {
    if (video) {
      data = {...data, video};
      setFilmSource(video);
    }
  }).catch((err) => { $("filmStatus").textContent = err.message || "Could not load the saved movie."; });
  localMedia("song").then((song) => {
    if (song) {
      data = {...data, song};
      setSongSource(song);
    }
  }).catch((err) => { $("songStatus").textContent = err.message || "Could not load the saved song."; });
}
setup.onclick = () => {
  view.hidden = true;
  edit.hidden = false;
  $("names").value = data.names;
  note.value = data.note;
  pics.value = "";
  $("clearPics").checked = false;
  const categories = normalizeCharacterTypes(data.characterTypes);
  const characterNames = normalizeCharacterNames(
    data.characterNames || playerNames,
    categories,
  );
  $("one").value = characterNames[0];
  $("two").value = characterNames[1];
  $("typeOne").value = categories[0];
  $("typeTwo").value = categories[1];
  updateCharacterNameLabels();
  privacy.textContent = online
    ? "Saved for both players. Only the owner can edit."
    : "Saved in this browser on this device.";
  panel.showModal();
};
$("typeOne").addEventListener("change", updateCharacterNameLabels);
$("typeTwo").addEventListener("change", updateCharacterNameLabels);
edit.onsubmit = async (e) => {
  e.preventDefault();
  save.disabled = true;
  try {
    let photos = [];
    for (let f of [...pics.files].slice(0, 6)) {
      let im = await createImageBitmap(f),
        a = document.createElement("canvas"),
        s = Math.min(1, 560 / Math.max(im.width, im.height));
      a.width = im.width * s;
      a.height = im.height * s;
      a.getContext("2d").drawImage(im, 0, 0, a.width, a.height);
      photos.push(a.toDataURL("image/jpeg", 0.62));
      im.close();
    }
    const changed = {
      ...data,
      names: $("names").value.trim() || "Our island",
      note: note.value,
      characterNames: normalizeCharacterNames([
        $("one").value,
        $("two").value,
      ], [
        $("typeOne").value,
        $("typeTwo").value,
      ]),
      characterTypes: normalizeCharacterTypes([
        $("typeOne").value,
        $("typeTwo").value,
      ]),
      photos: photos.length
        ? photos
        : $("clearPics").checked
          ? []
          : data.photos,
    };
    if (online)
      version = (await call("save", {
        data: {
          names: changed.names,
          note: changed.note,
          photos: changed.photos,
          characterNames: changed.characterNames,
          characterTypes: changed.characterTypes,
        },
        version,
      })).version;
    else {
      playerNames = [...changed.characterNames];
      try {
        localStorage.setItem(
          "moonbloom05",
          JSON.stringify({ data: {...changed, video: "", song: ""}, characterNames: changed.characterNames, playerNames }),
        );
      } catch {
        tell("Storage unavailable • Session only");
      }
    }
    data = changed;
    applyCharacterTypes(data.characterTypes);
    panel.close();
  } catch (e) {
    privacy.textContent = e.message || "Try a smaller JPG or PNG.";
  } finally {
    save.disabled = false;
  }
};
const memoryRoom = $("memoryRoom"), memoryGrid = $("memoryGrid"), memoryFiles = $("memoryFiles");
function renderMemoryRoom(items = data.hallPhotos || []) {
  memoryGrid.replaceChildren();
  $("memoryCount").textContent = items.length + " / 12";
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Your gallery is ready. Add a few favorite photos to bring its walls to life.";
    memoryGrid.append(empty);
    return;
  }
  items.forEach((src, index) => {
    const wrap = document.createElement("div");
    wrap.className = "memoryCard";
    const im = document.createElement("img");
    im.src = src;
    im.alt = "Photo hall picture " + (index + 1);
    const caption = document.createElement("span");
    caption.textContent = "MEMORY " + String(index + 1).padStart(2, "0");
    wrap.append(im, caption);
    memoryGrid.append(wrap);
  });
}
function localMedia(key, value, write = false) {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(Error("This browser does not support local media storage."));
    const opening = indexedDB.open("moonbloom-media", 1);
    opening.onerror = () => reject(opening.error || Error("Could not open local media storage."));
    opening.onupgradeneeded = () => opening.result.createObjectStore("media");
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction("media", write ? "readwrite" : "readonly");
      const store = tx.objectStore("media");
      const request = write ? store.put(value, key) : store.get(key);
      request.onsuccess = () => resolve(write ? true : request.result || "");
      request.onerror = () => reject(request.error || Error("Could not access saved media."));
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        reject(tx.error || Error("Could not save media."));
      };
    };
  });
}
$("memoryButton").onclick = async () => {
  memoryFiles.value = "";
  if (online && roomId) {
    $("memoryStatus").textContent = "Loading shared photos…";
    try {
      const saved = await call("hall-load");
      data = {
        ...data,
        hallPhotos: saved.photos || [],
        hallVersion: saved.version || "",
      };
      hallVersionLoadAttempt = saved.version || "";
      renderHallPhotos();
    } catch (err) {
      $("memoryStatus").textContent = err.message || "Could not load shared photos.";
      memoryRoom.showModal();
      return;
    }
  }
  renderMemoryRoom();
  memoryFiles.disabled = false;
  $("memorySave").disabled = false;
  $("memoryClear").disabled = false;
  $("memoryStatus").textContent = online
    ? "Both players can add or clear photos shared in the hall."
    : "Hall photos are saved in this browser on this device.";
  memoryRoom.showModal();
};
$("memoryClose").onclick = () => memoryRoom.close();
$("memorySave").onclick = async () => {
  let existing = data.hallPhotos || [];
  let hallVersion = data.hallVersion;
  if (online) {
    try {
      const saved = await call("hall-load");
      existing = saved.photos || [];
      hallVersion = saved.version || "";
      data = { ...data, hallPhotos: existing, hallVersion };
      hallVersionLoadAttempt = hallVersion;
      renderHallPhotos();
      renderMemoryRoom(existing);
    } catch (err) {
      $("memoryStatus").textContent = err.message || "Could not load shared photos.";
      return;
    }
  }
  const remaining = Math.max(0, 12 - existing.length);
  const files = [...memoryFiles.files].slice(0, remaining);
  if (!files.length) { $("memoryStatus").textContent = remaining ? "Choose one or more photos first." : "The hall already has 12 photos. Clear it to start again."; return; }
  const btn = $("memorySave"); btn.disabled = true;
  try {
    const photos = [...existing];
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL("image/jpeg", 0.5);
      bitmap.close();
      if (encoded.length > 180000) throw Error("A photo is still too large. Choose a smaller image.");
      photos.push(encoded);
    }
    const changed = {...data, hallPhotos: photos};
    if (online) {
      hallVersion = (await call("hall-save", {photos})).version;
      hallVersionLoadAttempt = hallVersion;
    }
    else localStorage.setItem("moonbloom05", JSON.stringify({data: {...changed, video: "", song: ""}, playerNames}));
    data = {...changed, hallVersion: hallVersion || ""};
    renderHallPhotos();
    renderMemoryRoom();
    $("memoryStatus").textContent = photos.length + " / 12 photos displayed in the hall.";
  } catch (err) {
    $("memoryStatus").textContent = err.message || "Upload failed. Try smaller photos.";
  } finally { btn.disabled = false; }
};
$("memoryClear").onclick = async () => {
  const btn = $("memoryClear");
  btn.disabled = true;
  try {
    let hallVersion = data.hallVersion;
    if (online) {
      hallVersion = (await call("hall-save", {photos: []})).version;
      hallVersionLoadAttempt = hallVersion;
    }
    const changed = {...data, hallPhotos: []};
    if (!online) localStorage.setItem("moonbloom05", JSON.stringify({data: {...changed, video: "", song: ""}, playerNames}));
    data = {...changed, hallVersion: hallVersion || ""};
    renderHallPhotos();
    renderMemoryRoom();
    $("memoryStatus").textContent = "The photo hall is clear.";
  } catch (err) {
    $("memoryStatus").textContent = err.message || "Could not clear the hall.";
  } finally {
    btn.disabled = false;
  }
};
const cinemaRoom = $("cinemaRoom"), filmStage = $("filmStage"), filmFile = $("filmFile");
let filmPreview = "";
$("cinemaLibrary").onclick = async () => {
  filmFile.value = "";
  if (filmPreview) URL.revokeObjectURL(filmPreview);
  filmPreview = "";
  $("filmHudBrand").textContent = data.names || "☾ Moonbloom";
  if (online && roomId) {
    $("filmStatus").textContent = "Loading the shared movie…";
    try {
      const saved = await call("film-load", {}, 120000);
      data = { ...data, video: saved.video || "", filmVersion: saved.version || "" };
    } catch (err) {
      $("filmStatus").textContent = err.message || "Could not load the shared movie.";
      cinemaRoom.showModal();
      return;
    }
  }
  $("filmStatus").textContent = online
    ? data.video ? "Both players can upload and watch the shared movie." : "Either player can upload a movie for both to watch."
    : "The saved movie is stored in this browser.";
  setFilmSource(data.video);
  cinemaRoom.showModal();
};
filmFile.onchange = () => {
  const file = filmFile.files[0];
  if (!file) return;
  if (filmPreview) URL.revokeObjectURL(filmPreview);
  filmPreview = URL.createObjectURL(file);
  setFilmSource(filmPreview);
  $("filmStatus").textContent = "Preview selected. Save movie to keep it on this island.";
};
$("filmUpload").onclick = async () => {
  const file = filmFile.files[0];
  if (!file) { $("filmStatus").textContent = "Choose a video file first."; return; }
  if (!["video/mp4", "video/webm", "video/ogg", "video/quicktime", "video/mpeg"].includes(file.type.toLowerCase()) || file.size > 200 * 1024 * 1024) {
    $("filmStatus").textContent = "Choose a supported video no larger than 200 MB.";
    return;
  }
  const btn = $("filmUpload");
  btn.disabled = true;
  try {
    const video = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || Error("Could not read the video file."));
      reader.readAsDataURL(file);
    });
    let filmVersion = data.filmVersion;
    if (online) {
      filmVersion = (await call("film-save", {video}, 120000)).version;
    } else await localMedia("film", video, true);
    data = {...data, video, filmVersion: filmVersion || ""};
    setFilmSource(video);
    if (filmPreview) URL.revokeObjectURL(filmPreview);
    filmPreview = "";
    $("filmStatus").textContent = online
      ? "Movie saved. Both players can watch together; the other player may need to tap Play to enable sound."
      : "Movie saved. It will play on the island cinema screen and here.";
  } catch (err) {
    $("filmStatus").textContent = err.message || "Movie upload failed.";
  } finally {
    btn.disabled = false;
  }
};
$("filmFullscreen").onclick = async () => {
  if (!data.video) { $("filmStatus").textContent = "Upload and save a movie first."; return; }
  try {
    enableFilmSound();
    const requestFull = filmStage.requestFullscreen?.bind(filmStage) || filmPlayer.requestFullscreen?.bind(filmPlayer);
    let full;
    if (requestFull) full = requestFull();
    else if (filmPlayer.webkitEnterFullscreen) filmPlayer.webkitEnterFullscreen();
    else throw Error("Full-screen playback is not supported by this browser.");
    await Promise.all([full, filmPlayer.play()]);
  } catch (err) {
    $("filmStatus").textContent = err.message || "Could not start full-screen playback.";
  }
};
$("filmExitFull").onclick = async () => {
  try {
    if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  } catch (err) {
    $("filmStatus").textContent = err.message || "Could not exit full screen.";
  }
};
$("filmCinema").onclick = () => {
  if (!data.video) { $("filmStatus").textContent = "Upload and save a movie first."; return; }
  enableFilmSound();
  cinemaRoom.close();
  board("cinema");
  filmPlayer.play().catch((err) => { $("filmStatus").textContent = err.message || "Could not play the movie."; });
};
$("filmClose").onclick = () => cinemaRoom.close();
const songRoom = $("songRoom"), songFile = $("songFile"), songUrl = $("songUrl"), songLinkSave = $("songLinkSave");
let songPreview = "";
async function openSongRoom() {
  songFile.value = "";
  songUrl.value = "";
  if (songPreview) URL.revokeObjectURL(songPreview);
  songPreview = "";
  $("songStatus").textContent = online ? "Loading the island song…" : "Loading your saved song…";
  songRoom.showModal();
  try {
    if (online) {
      const saved = await call("song-load", {}, 60000);
      data = {...data, song: saved.song || "", songVersion: saved.version || ""};
      songVersionLoadAttempt = saved.version || "";
    } else data = {...data, song: await localMedia("song")};
    setSongSource(data.song);
    $("songStatus").textContent = online
      ? data.song ? "Shared song loaded. Either player can change it; use Play song or the player controls." : "Either player can choose a song for the dance floor."
      : data.song ? "Saved song loaded. Use Play song or the player controls." : "Choose a song to play on the dance floor.";
  } catch (err) {
    $("songStatus").textContent = err.message || "Could not load the saved song.";
  }
}
songFile.onchange = () => {
  const file = songFile.files[0];
  if (!file) return;
  if (songPreview) URL.revokeObjectURL(songPreview);
  songPreview = URL.createObjectURL(file);
  setSongSource(songPreview);
  $("songStatus").textContent = "Preview selected. Save song to keep it on this island.";
};
$("songSave").onclick = async () => {
  const file = songFile.files[0];
  if (!file) { $("songStatus").textContent = "Choose a song file first."; return; }
  if (!file.type.startsWith("audio/") || file.size > 15 * 1024 * 1024) {
    $("songStatus").textContent = "Choose an audio file no larger than 15 MB.";
    return;
  }
  const btn = $("songSave");
  btn.disabled = true;
  try {
    const song = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || Error("Could not read the song file."));
      reader.readAsDataURL(file);
    });
    let songVersion = data.songVersion;
    if (online) {
      songVersion = (await call("song-save", {song}, 60000)).version;
      songVersionLoadAttempt = songVersion;
    } else await localMedia("song", song, true);
    data = {...data, song, songVersion: songVersion || ""};
    setSongSource(song);
    if (songPreview) URL.revokeObjectURL(songPreview);
    songPreview = "";
    $("songStatus").textContent = "Song saved. Press Play song to hear it on the dance floor.";
  } catch (err) {
    $("songStatus").textContent = err.message || "Could not save the song.";
  } finally {
    btn.disabled = false;
  }
};
songLinkSave.onclick = async () => {
  const videoId = youtubeVideoId(songUrl.value.trim());
  if (!videoId) {
    $("songStatus").textContent =
      "Paste a YouTube video link, such as youtube.com/watch or youtu.be.";
    return;
  }
  songLinkSave.disabled = true;
  try {
    const song = "youtube:" + videoId;
    let songVersion = data.songVersion;
    if (online) {
      songVersion = (await call("song-save", {song})).version;
      songVersionLoadAttempt = songVersion;
    } else await localMedia("song", song, true);
    if (songPreview) URL.revokeObjectURL(songPreview);
    songPreview = "";
    songFile.value = "";
    data = {...data, song, songVersion: songVersion || ""};
    setSongSource(song);
    $("songStatus").textContent = online
      ? "YouTube link saved. Press Play song; both players share the video and sound."
      : "YouTube link saved on this device. Press Play song to watch and listen.";
  } catch (err) {
    $("songStatus").textContent = err.message || "Could not save the YouTube link.";
  } finally {
    songLinkSave.disabled = false;
  }
};
$("songPlay").onclick = async () => {
  if (youtubeVideoId(data.song)) {
    if (!youtubePlayerReady) {
      $("songStatus").textContent = "YouTube's player is still loading. Try Play song again in a moment.";
      return;
    }
    try {
      youtubePlayer.playVideo();
    } catch (err) {
      $("songStatus").textContent = err.message || "Could not play this YouTube video.";
    }
    return;
  }
  if (!songPlayer.currentSrc) { $("songStatus").textContent = "Choose or save a song first."; return; }
  try {
    connectSongAudio();
    await songPlayer.play();
    if (songAnalyser) $("songStatus").textContent = "Now playing • dance floor lights react to the beat.";
  } catch (err) {
    $("songStatus").textContent = err.message || "Could not play this song.";
  }
};
$("songClear").onclick = async () => {
  const btn = $("songClear");
  btn.disabled = true;
  try {
    let songVersion = data.songVersion;
    if (online) {
      songVersion = (await call("song-save", {song: ""})).version;
      songVersionLoadAttempt = songVersion;
    } else await localMedia("song", "", true);
    data = {...data, song: "", songVersion: songVersion || ""};
    setSongSource("");
    if (songPreview) URL.revokeObjectURL(songPreview);
    songPreview = "";
    $("songStatus").textContent = "Saved song cleared.";
  } catch (err) {
    $("songStatus").textContent = err.message || "Could not clear the song.";
  } finally {
    btn.disabled = !!(online && id);
  }
};
$("songClose").onclick = () => songRoom.close();

let targets = [6, 13.8, -15],
  actions = ["Open memories", "Read letter", "Light the sky ♡"];
function gallery(i) {
  show(
    "THE ROSE WALK • " + (i + 1) + " / " + Math.max(1, data.photos.length),
    data.names,
    data.photos.length ? "" : "Add your photos with Personalize.",
    data.photos[i],
    () => {
      if (i + 1 < data.photos.length) gallery(i + 1);
      else stage = 1;
    },
  );
}
act.onclick = () => {
  if (
    lobby.open ||
    panel.open ||
    tour.open ||
    finish ||
    ready ||
    pair ||
    invite
  )
    return;
  const place = nearby();
  if (place === "music") return openSongRoom();
  if (place) return board(place);
  if (
    Math.hypot(
      dolls[id].p.position.x,
      dolls[id].p.position.z - targets[stage],
    ) > 2
  )
    return;
  if (stage === 0) gallery(0);
  else if (stage === 1)
    show(
      "A LETTER FOR YOU",
      data.names,
      data.note,
      null,
      () => (stage = 2),
      "letter",
    );
  else if (online) {
    if (paired) {
      ready = true;
      send({ ready: true });
    }
  } else {
    finish = performance.now();
    stage = 0;
  }
};
onkeydown = (e) => {
  if (lobby.open || panel.open || tour.open || $("chatRoom").open) return;
  keys[e.code] = 1;
  if (e.code === "KeyE" && !e.repeat) act.click();
};
onkeyup = (e) => (keys[e.code] = 0);
function reset() {
  dx = dz = 0;
  keys = {};
  dot.style.transform = "";
}
onblur = reset;
panel.onclose = () => {
  reset();
  panel.classList.remove("letter");
  next.textContent = "Continue";
};
function stick(e) {
  if ($("chatRoom").open) {
    reset();
    return;
  }
  let b = pad.getBoundingClientRect(),
    x = e.clientX - b.left - 56,
    y = e.clientY - b.top - 56,
    d = Math.max(35, Math.hypot(x, y));
  dx = x / d;
  dz = y / d;
  dot.style.transform = "translate(" + dx * 35 + "px," + dz * 35 + "px)";
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  stick(e);
};
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) stick(e);
};
pad.onlostpointercapture = reset;
// Horizontal motion follows the view. Keep the path visible on narrow screens.
let yaw = 0,
  pitch = 0.225,
  radius = 4.9,
  drag = null;
const surface = r.domElement;
function home() {
  yaw = 0;
  pitch = 0.225;
  radius = 4.9;
}
$("home").onclick = home;
$("portrait").onclick = () => {
  yaw = pi;
  pitch = 0.07;
  radius = cam.aspect < 0.8 ? 4.2 : 3.45;
};
$("cinemaMode").onclick = () => {
  if (pair?.kind !== "cinema") return;
  cinemaView = cinemaView === "fpp" ? "tpp" : "fpp";
  $("cinemaMode").textContent = cinemaView === "fpp" ? "Switch to TPP" : "Switch to FPP";
  follow(dolls[id].p.position);
};

surface.onpointerdown = (e) => {
  if (drag || finish || pair?.kind === "cinema") return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  surface.setPointerCapture(e.pointerId);
};
surface.onpointermove = (e) => {
  if (drag?.id !== e.pointerId || finish) return;
  yaw -= (e.clientX - drag.x) * 0.008;
  pitch = T.MathUtils.clamp(pitch + (e.clientY - drag.y) * 0.006, 0.035, 0.99);
  drag.x = e.clientX;
  drag.y = e.clientY;
};
surface.onlostpointercapture = () => (drag = null);
surface.onwheel = (e) => {
  radius = T.MathUtils.clamp(radius + e.deltaY * 0.003, 3.05, 5.6);
};
addEventListener("keydown", (e) => {
  if (!lobby.open && !panel.open && !$("chatRoom").open && e.code === "KeyC")
    home();
});
function follow(v) {
  const zoom = pair?.kind === "cinema" && cinemaView === "tpp" ? Math.min(1, cam.aspect * 1.28) : 1;
  if (cam.zoom !== zoom) {
    cam.zoom = zoom;
    cam.updateProjectionMatrix();
  }
  if (galleryIntroAt) {
    const progress = Math.min(1, (performance.now() - galleryIntroAt) / 3600),
      ease = 0.5 - 0.5 * cos(pi * progress),
      partner = dolls[1 - id].p.position,
      separation = Math.hypot(v.x - partner.x, v.z - partner.z),
      frameBoth = !!pair || (online && paired && peer && separation < 5),
      cx = frameBoth
        ? (v.x + partner.x) / 2
        : online
          ? v.x
          : (v.x + dolls[1].p.position.x) / 2,
      cz = frameBoth ? (v.z + partner.z) / 2 : v.z,
      d = Math.max(
        radius,
        1.46 / cam.aspect,
        frameBoth ? (1.6 + separation * 0.65) / Math.min(1, cam.aspect) : 0,
      ),
      h = cos(pitch) * d;
    galleryCameraTarget.set(
      cx + h * sin(yaw),
      1.35 + d * sin(pitch),
      cz + h * cos(yaw),
    );
    galleryLookTarget.set(cx, 1.35, cz);
    cam.position.lerpVectors(galleryCameraFrom, galleryCameraTarget, ease);
    galleryLookCurrent.lerpVectors(galleryLookFrom, galleryLookTarget, ease);
    cam.lookAt(galleryLookCurrent);
    sky.position.copy(cam.position);
    if (progress < 1) return;
    galleryIntroAt = 0;
    document.body.classList.remove("gallery-intro");
    $("galleryTitle").setAttribute("aria-hidden", "true");
  }
  if (pair && pair.kind === "cinema") {
    if (cinemaView === "fpp") {
      // Frame the movie screen and its speaker stacks without the seated avatars.
      cam.position.set(-10.5, 2.72, -6.3);
      cam.lookAt(-10.5, 2.72, -11.5);
      sky.position.copy(cam.position);
      return;
    }
    rideCam("cinema");
    return;
  }
  if (pair && trips[pair.kind]) return rideCam(pair.kind);
  const partner = dolls[1 - id].p.position;

  const separation = Math.hypot(v.x - partner.x, v.z - partner.z);

  const frameBoth = !!pair || (online && paired && peer && separation < 5);

  const cx = frameBoth
    ? (v.x + partner.x) / 2
    : online
      ? v.x
      : (v.x + dolls[1].p.position.x) / 2;

  const cz = frameBoth ? (v.z + partner.z) / 2 : v.z;

  const d = Math.max(
    radius,
    1.46 / cam.aspect,
    frameBoth ? (1.6 + separation * 0.65) / Math.min(1, cam.aspect) : 0,
  );
  const h = cos(pitch) * d;
  if (finish) {
    cam.position.set(0, 3.2, -12);
    cam.lookAt(0, 3.2, -22);
  } else {
    cam.position.set(
      cx + h * sin(yaw),
      1.35 + d * sin(pitch),
      cz + h * cos(yaw),
    );
    cam.lookAt(cx, 1.35, cz);
  }
  sky.position.copy(cam.position);
}
let prev = 0,
  last = 0,
  side = 1;
function frame(ms) {
  requestAnimationFrame(frame);
  let t = ms / 1000,
    dt = Math.min(0.08, t - prev);
  prev = t;
  scenery(t);
  document.body.classList.toggle("cinema", pair?.kind === "cinema");
  let me = dolls[id],
    other = dolls[1 - id],
    v = me.p.position,
    w = other.p.position;
  let x =
      dx +
      (keys.KeyD || keys.ArrowRight || 0) -
      (keys.KeyA || keys.ArrowLeft || 0),
    z =
      dz +
      (keys.KeyS || keys.ArrowDown || 0) -
      (keys.KeyW || keys.ArrowUp || 0);
  garden(t, dt);
  if (
    lobby.open ||
    panel.open ||
    tour.open ||
    ready ||
    finish ||
    invite ||
    galleryIntroAt ||
    (pair && (pair.kind !== "hands" || id !== pair.lead))
  )
    x = z = 0;
  let k = (3 * dt) / Math.max(1, Math.hypot(x, z)),
    oldX = v.x,
    oldZ = v.z;
  const nz = T.MathUtils.clamp(
    v.z + k * (z * cos(yaw) - x * sin(yaw)),
    -18.5,
    22.4,
  );
  const nx = v.x + k * (x * cos(yaw) + z * sin(yaw));
  const limit = Math.max(
    15.1 * Math.sqrt(Math.max(0, 1 - ((nz - 13) / 9.5) ** 2)),
    17.4 * Math.sqrt(Math.max(0, 1 - (nz / 18.8) ** 2)),
  );
  v.x = T.MathUtils.clamp(nx, -Math.max(1.35, limit), Math.max(1.35, limit));
  v.z = nz;
  let speed = Math.min(
    1,
    Math.hypot(v.x - oldX, v.z - oldZ) / Math.max(0.001, 3 * dt),
  );
  if (speed > 0.05) {
    let diff = Math.atan2(oldX - v.x, oldZ - v.z) - me.p.rotation.y;
    me.p.rotation.y +=
      Math.atan2(sin(diff), cos(diff)) * (1 - Math.exp(-16 * dt));
  }
  if (t - last > 0.075 && !trips[pair?.kind]) {
    send({ pos: [v.x, v.z, me.p.rotation.y, speed > 0.05] });
    last = t;
  }
  me.p.visible = true;
  other.p.visible = !online || paired;
  if (v.x > 2) side = -1;
  else if (v.x < -2) side = 1;
  let companion =
    online && peer
      ? peer
      : [v.x + side * 1.02, v.z, me.p.rotation.y, speed > 0.05];
  w.x += (companion[0] - w.x) * Math.min(1, dt * 10);
  w.z += (companion[1] - w.z) * Math.min(1, dt * 10);
  other.p.rotation.y = companion[2];
  if (finish) {
    dolls.forEach((a, i) => {
      a.p.position.set(i ? 0.55 : -0.55, 0.06, -15);
      a.p.rotation.y = 0;
    });
  }
  let elapsed = (ms - finish) / 1000,
    dance = finish && elapsed > 3;
  const countingDown = !!finish && elapsed < 3,
    countdownText = countingDown ? String(Math.max(1, Math.ceil(3 - elapsed))) : "",
    displayText =
      typeof data.note === "string" && data.note.trim()
        ? data.note.trim()
        : data.names || "Together under one sky";
  if (skyCountdown.textContent !== countdownText)
    skyCountdown.textContent = countdownText;
  if (skyText.textContent !== displayText) skyText.textContent = displayText;
  if (skyCountdown.classList.contains("visible") !== countingDown) {
    skyCountdown.classList.toggle("visible", countingDown);
    skyCountdown.setAttribute("aria-hidden", String(!countingDown));
  }
  if (skyMessage.classList.contains("visible") !== !!dance) {
    skyMessage.classList.toggle("visible", !!dance);
    skyMessage.setAttribute("aria-hidden", String(!dance));
  }
  const pace =
    pair?.kind === "hands"
      ? pair.lead === id
        ? speed
        : Number(!!companion[3])
      : null;
  animateDoll(me, pace ?? speed, t, dt, dance);
  animateDoll(
    other,
    pace ?? (online ? Number(!!companion[3]) : speed),
    t,
    dt,
    dance,
  );
  pose(t, ms);
  heart.visible = !!dance;
  heart.scale.setScalar(
    dance ? Math.min(1, elapsed - 3) * (1 + 0.07 * sin(t * 5)) : 0.01,
  );
  heartGlow.intensity = dance ? 4.5 + 2.5 * (0.5 + 0.5 * sin(t * 5)) : 0;
  lanterns.forEach((q, i) => {
    q.visible = !!dance;
    q.position.y = ((elapsed - 3) * 1.4 + i * 0.6) % 13;
  });
  if (finish && elapsed > 15) {
    home();
    finish = 0;
    v.z = 5;
    v.x = id ? 0.5 : -0.5;
    me.p.rotation.y = 0;
  }
  let dist = targets[stage] - v.z,
    range = Math.hypot(v.x, dist),
    near = range <= 2;
  act.textContent = finish
    ? "♡ " + data.names
    : ready
      ? "Waiting for partner"
      : near
        ? actions[stage]
        : ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
            ((Math.round(((yaw + Math.atan2(-v.x, -dist)) * 4) / pi) % 8) + 8) %
              8
          ] +
          " " +
          Math.ceil(range) +
          " m • " +
          ["Roses", "Letter", "Pier"][stage];
  act.disabled = !near || !!finish || ready;
  hint.textContent = finish
    ? dance
      ? "✦   Together under one sky   ✦"
      : Math.ceil(3 - elapsed)
    : ready
      ? "Both players must light the sky"
      : near
        ? online && !paired && stage === 2
          ? "Join from the second device"
          : "Tap the gold button or press E"
        : "Drag to look • WASD / joystick";
  ui.disabled = !!finish || ready;
  if (pair || invite) {
    act.disabled = true;
    act.textContent = pair ? verbs[pair.kind] : "Invitation";
    hint.textContent = pair
      ? pair.kind === "hands"
        ? pair.lead === id
          ? "You lead • Walk together"
          : "Your partner leads"
        : "Drag to rotate • Stop to explore"
      : "Waiting for a reply";
  } else if (ms < until) hint.textContent = info;
  else if (!near && !finish && !ready) {
    hint.textContent =
      Math.abs(v.z - 4) < 3
        ? v.x > 5
          ? "Prism floor • Try Dance"
          : v.x < -5
            ? "Blossom grove • Try Propose"
            : "← Blossom grove   •   Dance floor →"
        : "Drag to look • WASD / joystick";
  }
  const riding = !!trips[pair?.kind];
  document.body.classList.toggle("riding", riding);
  const rideTitle = rideTitles[pair?.kind] || "";
  if ($("rideTitle").textContent !== rideTitle) $("rideTitle").textContent = rideTitle;
  $("explore").disabled = !!(pair || invite || finish || ready);
  const interaction = !pair && !invite && !finish && !ready ? nearby() : null;
  if (riding) hint.textContent = "Drag to look around • Stop to leave";
  else if (interaction) {
    act.disabled = false;
    act.textContent = interaction === "music" ? "♫ Open the sound box" : trips[interaction][2];
    if (ms >= until) hint.textContent = "Tap the gold button or press E";
  } else if (!pair && !invite && !finish && !ready && v.z > 15 && ms >= until)
    hint.textContent = "Moonlit beach • Explore for rides";
  follow(v);
  r.render(S, cam);
  tags();
}
requestAnimationFrame(frame);
