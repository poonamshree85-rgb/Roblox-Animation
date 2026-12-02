// Procedural sets, looks, props, and effects for Town Story Engine (Three.js).
// Coordinates are Blender-space (+Z up, +Y forward, +X right) inside worldGroup.

export const LOOKS = {
  day:        { sky: '#7ec8f2', fog: '#cfe6f4', fogNear: 60,  fogFar: 240, sunColor: '#fff1dc', sunInt: 2.3, sunElev: 52, sunAz: -38, ambSky: '#cfe6f4', ambGnd: '#6b8e5a', ambInt: 0.95 },
  night:      { sky: '#040d18', fog: '#0f2029', fogNear: 30,  fogFar: 130, sunColor: '#eef0ff', sunInt: 2.1, sunElev: 50, sunAz: 35,  ambSky: '#3b4388', ambGnd: '#16282e', ambInt: 0.7 },
  interior:   { sky: '#f2e4ec', fog: null,      fogNear: 999, fogFar: 999, sunColor: '#fff4ec', sunInt: 1.5, sunElev: 60, sunAz: -20, ambSky: '#fff6f9', ambGnd: '#cbb5c2', ambInt: 1.3 },
  hall:       { sky: '#eef0ff', fog: null,      fogNear: 999, fogFar: 999, sunColor: '#fff6ea', sunInt: 1.4, sunElev: 70, sunAz: -30, ambSky: '#f8fafc', ambGnd: '#cbd5e1', ambInt: 1.35 },
  hall_night: { sky: '#0f172a', fog: '#1e293b', fogNear: 40,  fogFar: 160, sunColor: '#9fb4ff', sunInt: 1.1, sunElev: 40, sunAz: 40,  ambSky: '#475569', ambGnd: '#1e293b', ambInt: 0.75 },
  room:       { sky: '#f6ecf0', fog: null,      fogNear: 999, fogFar: 999, sunColor: '#fff1dc', sunInt: 1.4, sunElev: 45, sunAz: -30, ambSky: '#fef3c7', ambGnd: '#d6c3b3', ambInt: 1.25 },
  dusk:       { sky: '#e2607a', fog: '#f2a37a', fogNear: 50,  fogFar: 200, sunColor: '#ffb070', sunInt: 2.2, sunElev: 16, sunAz: -70, ambSky: '#c084fc', ambGnd: '#4c1d95', ambInt: 0.9 },
  aerial:     { sky: '#7ec8f2', fog: null,      fogNear: 999, fogFar: 999, sunColor: '#fff1dc', sunInt: 2.3, sunElev: 55, sunAz: -35, ambSky: '#cfe6f4', ambGnd: '#6b8e5a', ambInt: 1.0 },
};

export const SET_LOOK = {
  baseplate: 'day', baseplate_night: 'night', driveway: 'day', interior: 'interior',
  school_hall: 'hall', school_hall_night: 'hall_night', cafeteria: 'hall', bedroom: 'room',
  park: 'day', school_front: 'day', dining_room: 'interior', doctor_office: 'hall',
  map_room: 'interior', playground: 'day', maze_gate: 'dusk', maze_hall: 'day',
  maze_deadend: 'day', maze_exit: 'day', maze_aerial: 'aerial', north_pole: 'day',
};

// The user's grass photo texture (assets/textures/grass_col.jpg) wins over procedural studs
// when the render harness inlines it via window.__ASSET_FILES__.
let _grassTex = null;
export async function preloadSetTextures(THREE) {
  const f = window.__ASSET_FILES__;
  if (!f || !f['textures/grass_col.jpg'] || _grassTex) return;
  const loader = new THREE.TextureLoader();
  _grassTex = await loader.loadAsync(f['textures/grass_col.jpg']);
  _grassTex.colorSpace = THREE.SRGBColorSpace;
  _grassTex.wrapS = THREE.RepeatWrapping;
  _grassTex.wrapT = THREE.RepeatWrapping;
  _grassTex.anisotropy = 4;
}

export function lookFor(setName, override) {
  const baseName = (typeof override === 'string' && LOOKS[override])
    ? override
    : (SET_LOOK[setName] || (setName.includes('night') ? 'night' : 'day'));
  const lk = { ...LOOKS[baseName] };
  if (override && typeof override === 'object') Object.assign(lk, override);
  return lk;
}

function makeStudTexture(baseHex, ringHex, THREE) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = ringHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.fillStyle = ringHex;
  ctx.beginPath();
  ctx.roundRect(18, 18, 92, 92, 16);
  ctx.fill();
  ctx.fillStyle = baseHex;
  ctx.beginPath();
  ctx.roundRect(26, 26, 76, 76, 12);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTileTexture(c1, c2, THREE) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c2; ctx.fillRect(0, 0, 64, 64); ctx.fillRect(64, 64, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function box(parent, sx, sy, sz, x, y, z, color, THREE, opts = {}) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.65,
    metalness: opts.metal ?? 0.05,
    emissive: opts.emit ? new THREE.Color(color) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emit || 0,
    map: opts.map || null,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (opts.yaw) m.rotation.z = THREE.MathUtils.degToRad(opts.yaw);
  m.castShadow = opts.shadow !== false;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function floorPlane(parent, w, d, color, THREE, tex = null, rep = 100) {
  const geo = new THREE.PlaneGeometry(w, d);
  if (tex) tex.repeat.set(rep, rep);
  const mat = new THREE.MeshStandardMaterial({
    color: tex ? '#ffffff' : color,
    map: tex,
    roughness: 0.78,
    metalness: 0.02,
  });
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addPine(parent, x, y, scale, dark, THREE) {
  box(parent, 1.2 * scale, 1.2 * scale, 3.0 * scale, x, y, 1.5 * scale, '#5c3a21', THREE);
  const leaf = dark ? '#164e3f' : '#228b4d';
  box(parent, 4.4 * scale, 4.4 * scale, 2.4 * scale, x, y, 3.8 * scale, leaf, THREE);
  box(parent, 3.2 * scale, 3.2 * scale, 2.2 * scale, x, y, 5.8 * scale, leaf, THREE);
  box(parent, 1.8 * scale, 1.8 * scale, 2.0 * scale, x, y, 7.6 * scale, leaf, THREE);
}

function addClouds(parent, THREE, color = '#ffffff') {
  const coords = [[-40, -60, 46], [25, -75, 50], [-65, 30, 48], [55, 50, 52], [0, -90, 55]];
  for (const [x, y, z] of coords) {
    box(parent, 18, 10, 4, x, y, z, color, THREE, { shadow: false, rough: 0.9 });
    box(parent, 12, 8, 4, x + 5, y + 2, z + 2.5, color, THREE, { shadow: false, rough: 0.9 });
  }
}

export function buildSet(setName, parent, THREE) {
  const isNight = setName.includes('night');
  const s = setName.replace('_night', '');

  if (s === 'baseplate' || s === 'playground' || s.startsWith('maze') || s === 'north_pole') {
    const col = s === 'north_pole' ? '#eef6ff' : '#58c448';
    const ring = s === 'north_pole' ? '#d8e8f8' : '#4cb83d';
    const useGrass = s !== 'north_pole' && Boolean(_grassTex);
    const tex = useGrass ? _grassTex : makeStudTexture(col, ring, THREE);
    floorPlane(parent, 400, 400, col, THREE, tex, useGrass ? 90 : 160);
    for (const [x, y, h] of [[-28, -32, 16], [-18, -36, 11], [26, -34, 18], [35, -24, 12], [-34, 28, 14], [32, 30, 15]]) {
      box(parent, 5, 5, h, x, y, h / 2, isNight ? '#5c578c' : '#cbd5e1', THREE);
      box(parent, 3.5, 3.5, 2, x, y, h + 1, isNight ? '#7c74b8' : '#94a3b8', THREE);
    }
    for (const [x, y, sc] of [[-22, -22, 1.1], [20, -25, 1.25], [-26, 20, 1.0], [24, 22, 1.15]]) {
      addPine(parent, x, y, sc, isNight, THREE);
    }
    if (!isNight) addClouds(parent, THREE);
    return;
  }

  if (s === 'driveway') {
    const grassTex = makeStudTexture('#4fa845', '#43963a', THREE);
    floorPlane(parent, 400, 400, '#4fa845', THREE, grassTex, 150);
    // Concrete driveway & road
    box(parent, 17, 48, 0.08, 0, -2, 0.04, '#cbd5e1', THREE);
    box(parent, 300, 18, 0.08, 0, 32, 0.04, '#334155', THREE); // asphalt road
    for (let x = -120; x <= 120; x += 12) {
      box(parent, 6, 0.5, 0.1, x, 32, 0.06, '#facc15', THREE, { shadow: false });
    }
    // Brick house behind (-y)
    box(parent, 32, 18, 16, 0, -34, 8, '#b4533c', THREE);
    box(parent, 35, 21, 3, 0, -34, 17.5, '#334155', THREE);
    box(parent, 11, 0.6, 8, 0, -25, 4, '#f8fafc', THREE); // garage door
    box(parent, 3.2, 0.6, 6.5, -10, -25, 3.25, '#78350f', THREE); // front door
    for (const [px, py] of [[-12, -16], [12, -16], [-18, 12], [18, 12]]) addPine(parent, px, py, 1.1, false, THREE);
    addClouds(parent, THREE);
    return;
  }

  if (s === 'school_front') {
    const grassTex = makeStudTexture('#52ad47', '#46993c', THREE);
    floorPlane(parent, 400, 400, '#52ad47', THREE, grassTex, 150);
    box(parent, 300, 12, 0.08, 0, 0, 0.04, '#cbd5e1', THREE); // sidewalk
    box(parent, 300, 18, 0.08, 0, -15, 0.04, '#334155', THREE); // street
    for (let x = -120; x <= 120; x += 12) box(parent, 6, 0.5, 0.1, x, -15, 0.06, '#facc15', THREE, { shadow: false });
    // School building (+y side)
    box(parent, 56, 20, 22, 0, 18, 11, '#c2593f', THREE);
    box(parent, 14, 2, 10, 0, 7.8, 5, '#475569', THREE); // entrance
    box(parent, 18, 1, 3, 0, 7.5, 13, '#fef3c7', THREE); // SCHOOL sign
    for (let x = -22; x <= 22; x += 8) {
      if (Math.abs(x) < 6) continue;
      box(parent, 4, 0.6, 4.5, x, 7.9, 6, '#bae6fd', THREE);
      box(parent, 4, 0.6, 4.5, x, 7.9, 14, '#bae6fd', THREE);
    }
    for (const [px, py] of [[-32, 6], [32, 6], [-26, -26], [26, -26]]) addPine(parent, px, py, 1.2, false, THREE);
    addClouds(parent, THREE);
    return;
  }

  if (s === 'school_hall' || s === 'cafeteria') {
    const tile = makeTileTexture('#e2e8f0', '#cbd5e1', THREE);
    floorPlane(parent, 120, 120, '#e2e8f0', THREE, tile, 30);
    // Back wall (-y) with lockers
    box(parent, 80, 1.5, 16, 0, -10, 8, '#f1f5f9', THREE);
    if (s === 'school_hall') {
      for (let x = -28; x <= 28; x += 2.6) {
        box(parent, 2.3, 1.8, 8, x, -8.5, 4, '#2563eb', THREE);
      }
    } else {
      // Cafeteria tables
      for (const [tx, ty] of [[-8, -2], [8, -2], [-8, 6], [8, 6]]) {
        box(parent, 8, 3.2, 0.4, tx, ty, 2.2, '#f8fafc', THREE);
        box(parent, 7, 1.0, 0.3, tx, ty - 2.2, 1.2, '#ef4444', THREE);
        box(parent, 7, 1.0, 0.3, tx, ty + 2.2, 1.2, '#ef4444', THREE);
      }
    }
    return;
  }

  if (s === 'bedroom' || s === 'interior' || s === 'dining_room' || s === 'doctor_office' || s === 'map_room') {
    const wood = makeTileTexture('#c69463', '#b38252', THREE);
    floorPlane(parent, 60, 60, '#c69463', THREE, wood, 18);
    box(parent, 32, 1.2, 14, 0, -10, 7, '#f8fafc', THREE); // back wall
    if (s === 'bedroom') {
      box(parent, 6, 9, 2, -8, -5, 1, '#3b82f6', THREE); // bed
      box(parent, 5.4, 2.2, 0.8, -8, -8, 2.3, '#ffffff', THREE); // pillow
      box(parent, 5, 3, 2.5, 7, -7, 1.25, '#92400e', THREE); // desk
      box(parent, 4, 0.3, 6, 0, -9.2, 5.5, '#bae6fd', THREE, { metal: 0.6, rough: 0.1 }); // mirror
    } else if (s === 'dining_room') {
      box(parent, 10, 5, 0.4, 0, -1, 2.4, '#78350f', THREE); // dining table
      for (const lx of [-4.2, 4.2]) for (const ly of [-1.8, 1.8]) box(parent, 0.5, 0.5, 2.2, lx, -1 + ly, 1.1, '#5c2808', THREE);
    }
    return;
  }

  // Park / fallback
  const grass = _grassTex || makeStudTexture('#4fb548', '#429e3b', THREE);
  floorPlane(parent, 300, 300, '#4fb548', THREE, grass, _grassTex ? 70 : 120);
  box(parent, 160, 7, 0.08, 0, 0, 0.04, '#d6d3d1', THREE); // paved park path
  for (const [px, py] of [[-18, -10], [18, -10], [-14, 12], [14, 12]]) addPine(parent, px, py, 1.2, false, THREE);
  addClouds(parent, THREE);
}

export function createPropMesh(p, THREE) {
  const name = p.prop || p.kind || 'box';
  const col = p.color || '#f59e0b';
  const g = new THREE.Group();

  if (name === 'bus' || name === 'school_bus') {
    box(g, 18, 6.2, 5.5, 0, 0, 3.6, '#facc15', THREE);
    box(g, 18.2, 6.4, 0.5, 0, 0, 3.0, '#111827', THREE);
    for (let x = -6; x <= 6; x += 3) box(g, 2.0, 6.4, 1.8, x, 0, 4.6, '#bae6fd', THREE);
    for (const wx of [-5.5, 5.5]) for (const wy of [-3.0, 3.0]) box(g, 2.2, 0.8, 2.2, wx, wy, 1.1, '#111827', THREE);
    return g;
  }
  if (name === 'controller') {
    box(g, 1.2, 0.6, 0.35, 0, 0, 0.2, '#2b2f3a', THREE);
    box(g, 0.3, 0.14, 0.06, 0, 0.14, 0.4, '#60a5fa', THREE, { emit: 0.7 });
    return g;
  }
  if (name === 'phone') {
    box(g, 0.55, 0.12, 0.95, 0, 0, 0.5, '#1e293b', THREE);
    box(g, 0.46, 0.14, 0.82, 0, 0.01, 0.5, '#38bdf8', THREE, { emit: 0.5 });
    return g;
  }
  if (name === 'pizza_box') {
    box(g, 2.4, 2.4, 0.45, 0, 0, 0.22, '#f8fafc', THREE);
    box(g, 1.2, 1.2, 0.47, 0, 0, 0.23, '#ef4444', THREE);
    return g;
  }
  if (name === 'cookie_jar') {
    box(g, 1.2, 1.2, 1.5, 0, 0, 0.75, '#f59e0b', THREE);
    box(g, 0.9, 0.9, 0.35, 0, 0, 1.65, '#78350f', THREE);
    return g;
  }
  if (name === 'lamp' || name === 'lamp_broken') {
    box(g, 0.5, 0.5, 2.2, 0, 0, 1.1, '#78350f', THREE);
    box(g, 1.3, 1.3, 1.0, 0, 0, 2.5, '#fef3c7', THREE, { emit: 0.4 });
    if (name === 'lamp_broken') g.rotation.x = 1.35;
    return g;
  }
  const sz = p.size || [1.2, 1.2, 1.2];
  box(g, sz[0], sz[1], sz[2], 0, 0, sz[2] / 2, col, THREE);
  return g;
}
