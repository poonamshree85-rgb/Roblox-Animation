// Procedural R6 Roblox-style character rig, 33-character cast palette, and 23 expressive faces.
// Uses exact Blender coordinates (+Z up, +Y forward, +X right) inside worldGroup.

export const CAST_PALETTE = {
  leo:       { skin: '#f1c27d', shirt: '#d9383a', pants: '#2b4c7e', hair: '#2a1d17', style: 'messy', height: 1.0 },
  mia:       { skin: '#f5cfa0', shirt: '#ec6b9e', pants: '#3b4a6b', hair: '#5c3824', style: 'long',  height: 0.98 },
  ben:       { skin: '#e8b482', shirt: '#3b82f6', pants: '#1f2937', hair: '#3b2417', style: 'cap',   cap: '#ef4444', height: 1.0 },
  zoe:       { skin: '#f7d5b2', shirt: '#8b5cf6', pants: '#27272a', hair: '#eab308', style: 'bob',   height: 0.98 },
  sam:       { skin: '#e0ac86', shirt: '#22c55e', pants: '#334155', hair: '#4a2c18', style: 'messy', height: 1.0 },
  alex:      { skin: '#f1c27d', shirt: '#facc15', pants: '#1e293b', hair: '#1e1b18', style: 'headphones', height: 1.0 },
  chloe:     { skin: '#f5cfa0', shirt: '#14b8a6', pants: '#3f3f46', hair: '#3a2214', style: 'ponytail', height: 0.98 },
  max:       { skin: '#d89b6c', shirt: '#f97316', pants: '#1e3a5f', hair: '#1c1917', style: 'spiky', height: 1.0 },
  lily:      { skin: '#f8d8be', shirt: '#a855f7', pants: '#4c1d95', hair: '#18181b', style: 'long',  height: 0.96 },
  noah:      { skin: '#e8b482', shirt: '#64748b', pants: '#1e293b', hair: '#52341e', style: 'glasses', height: 1.0 },
  dad:       { skin: '#e0ac86', shirt: '#2563eb', pants: '#475569', hair: '#3b2417', style: 'short', height: 1.16 },
  mom:       { skin: '#f5cfa0', shirt: '#fef3c7', pants: '#334155', hair: '#6b3e26', style: 'bob',   height: 1.12 },
  principal: { skin: '#e0ac86', shirt: '#1e293b', pants: '#0f172a', hair: '#94a3b8', style: 'short', height: 1.18 },
  coach:     { skin: '#c68642', shirt: '#dc2626', pants: '#1e293b', hair: '#1c1917', style: 'cap',   cap: '#1e293b', height: 1.16 },
  teacher:   { skin: '#f1c27d', shirt: '#0d9488', pants: '#334155', hair: '#78350f', style: 'bun',   height: 1.12 },
  doctor:    { skin: '#f1c27d', shirt: '#f8fafc', pants: '#38bdf8', hair: '#27272a', style: 'short', height: 1.15 },
  officer:   { skin: '#d89b6c', shirt: '#1e3a8a', pants: '#172554', hair: '#18181b', style: 'cap',   cap: '#172554', height: 1.16 },
  chef:      { skin: '#f5cfa0', shirt: '#ffffff', pants: '#1e293b', hair: '#3b2417', style: 'chef',  height: 1.14 },
  gary:      { skin: '#d89b6c', shirt: '#78350f', pants: '#3f3f46', hair: '#6b7280', style: 'short', height: 1.14 },
  karen:     { skin: '#f7d5b2', shirt: '#f472b6', pants: '#475569', hair: '#fde047', style: 'bob',   height: 1.12 },
  bully:     { skin: '#e0ac86', shirt: '#18181b', pants: '#27272a', hair: '#292524', style: 'spiky', height: 1.1 },
  nerd:      { skin: '#f7d5b2', shirt: '#e0f2fe', pants: '#334155', hair: '#451a03', style: 'glasses', height: 1.0 },
  skater:    { skin: '#e8b482', shirt: '#06b6d4', pants: '#1e293b', hair: '#27272a', style: 'beanie', cap: '#f97316', height: 1.0 },
  gamer:     { skin: '#f1c27d', shirt: '#6366f1', pants: '#18181b', hair: '#18181b', style: 'headphones', height: 1.0 },
  red:       { skin: '#f5cd30', shirt: '#ef4444', pants: '#2563eb', hair: null, style: 'none', height: 1.0 },
  blue:      { skin: '#f5cd30', shirt: '#3b82f6', pants: '#1e293b', hair: null, style: 'none', height: 1.0 },
  green:     { skin: '#f5cd30', shirt: '#22c55e', pants: '#1e293b', hair: null, style: 'none', height: 1.0 },
  yellow:    { skin: '#f5cd30', shirt: '#eab308', pants: '#16a34a', hair: null, style: 'none', height: 1.0 },
  pink:      { skin: '#f5cd30', shirt: '#ec4899', pants: '#334155', hair: null, style: 'none', height: 1.0 },
  purple:    { skin: '#f5cd30', shirt: '#9333ea', pants: '#1e293b', hair: null, style: 'none', height: 1.0 },
  shadow:    { skin: '#18181b', shirt: '#09090b', pants: '#09090b', hair: null, style: 'none', height: 1.05 },
  guard:     { skin: '#d89b6c', shirt: '#334155', pants: '#1e293b', hair: '#0f172a', style: 'cap',   cap: '#0f172a', height: 1.15 },
  kid:       { skin: '#f1c27d', shirt: '#38bdf8', pants: '#334155', hair: '#3b2417', style: 'short', height: 0.98 },
};

function hashSpec(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const skins = ['#f1c27d', '#e0ac86', '#f5cfa0', '#c68642', '#8d5524'];
  const shirts = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];
  const pants = ['#1e293b', '#334155', '#2b4c7e', '#3f3f46'];
  const hairs = ['#1c1917', '#3b2417', '#6b3e26', '#eab308', '#475569'];
  return {
    skin: skins[h % skins.length],
    shirt: shirts[(h >> 3) % shirts.length],
    pants: pants[(h >> 6) % pants.length],
    hair: hairs[(h >> 9) % hairs.length],
    style: ['short', 'messy', 'spiky', 'bob'][h % 4],
    height: 1.0,
  };
}

export function getAvatarSpec(avatarName) {
  const key = (avatarName || 'kid').toLowerCase().replace(/^.*[/\\]/, '');
  if (CAST_PALETTE[key]) return CAST_PALETTE[key];
  return hashSpec(key);
}

const _faceCache = new Map();

export function getFaceTexture(faceName, skinHex, THREE) {
  const f = (faceName || 'neutral').toLowerCase();
  const key = `${f}|${skinHex}`;
  if (_faceCache.has(key)) return _faceCache.get(key);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  if (f === 'blank') {
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    _faceCache.set(key, tex);
    return tex;
  }

  // Blush
  if (f === 'blushing' || f === 'joy' || f === 'love' || f === 'happy') {
    ctx.fillStyle = 'rgba(255, 105, 135, 0.45)';
    ctx.beginPath(); ctx.ellipse(58, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(198, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Eyes
  const drawEye = (cx, cy, r = 15) => {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.78, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - r * 0.25, cy - r * 0.35, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.strokeStyle = '#111827';
  ctx.fillStyle = '#111827';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (f === 'love') {
    ctx.fillStyle = '#ef4444';
    for (const cx of [84, 172]) {
      ctx.beginPath();
      ctx.moveTo(cx, 126);
      ctx.bezierCurveTo(cx - 24, 96, cx - 32, 128, cx, 144);
      ctx.bezierCurveTo(cx + 32, 128, cx + 24, 96, cx, 126);
      ctx.fill();
    }
  } else if (f === 'joy' || f === 'pain') {
    ctx.lineWidth = 8;
    for (const [cx, dir] of [[84, 1], [172, -1]]) {
      ctx.beginPath();
      if (f === 'joy') {
        ctx.arc(cx, 126, 18, Math.PI * 1.1, Math.PI * 1.9);
      } else {
        ctx.moveTo(cx - 14 * dir, 104); ctx.lineTo(cx + 14 * dir, 118); ctx.lineTo(cx - 14 * dir, 132);
      }
      ctx.stroke();
    }
  } else if (f === 'dizzy') {
    ctx.lineWidth = 7;
    for (const cx of [84, 172]) {
      ctx.beginPath();
      ctx.moveTo(cx - 14, 104); ctx.lineTo(cx + 14, 132);
      ctx.moveTo(cx + 14, 104); ctx.lineTo(cx - 14, 132);
      ctx.stroke();
    }
  } else if (f === 'shock' || f === 'scream' || f === 'terror') {
    for (const cx of [84, 172]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(cx, 116, 20, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(cx, 118, 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (f === 'sus' || f === 'smug') {
    ctx.fillStyle = '#111827';
    ctx.fillRect(66, 114, 36, 11);
    ctx.fillRect(154, 114, 36, 11);
  } else {
    drawEye(84, 118, 15);
    drawEye(172, 118, 15);
  }

  // Tears
  if (f === 'cry' || f === 'sob' || f === 'teary') {
    ctx.fillStyle = '#38bdf8';
    for (const cx of [84, 172]) {
      ctx.fillRect(cx - 7, 134, 14, f === 'sob' ? 54 : 30);
    }
  }

  // Eyebrows
  ctx.lineWidth = 7;
  if (f === 'angry' || f === 'furious' || f === 'evil') {
    ctx.beginPath(); ctx.moveTo(62, 86); ctx.lineTo(106, 102); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(194, 86); ctx.lineTo(150, 102); ctx.stroke();
  } else if (f === 'sad' || f === 'cry' || f === 'sob' || f === 'worried' || f === 'teary') {
    ctx.beginPath(); ctx.moveTo(62, 100); ctx.lineTo(104, 88); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(194, 100); ctx.lineTo(152, 88); ctx.stroke();
  } else if (f === 'shock' || f === 'terror' || f === 'scream') {
    ctx.beginPath(); ctx.arc(84, 88, 20, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(172, 88, 20, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (f === 'sus') {
    ctx.beginPath(); ctx.moveTo(64, 96); ctx.lineTo(104, 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(152, 102); ctx.lineTo(194, 90); ctx.stroke();
  }

  // Mouth
  ctx.lineWidth = 7;
  ctx.fillStyle = '#111827';
  if (f === 'happy' || f === 'joy' || f === 'grin' || f === 'love') {
    ctx.beginPath();
    ctx.arc(128, 158, 30, 0.1 * Math.PI, 0.9 * Math.PI);
    if (f === 'grin' || f === 'joy') {
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.stroke();
    }
  } else if (f === 'shock' || f === 'scream' || f === 'terror' || f === 'sob') {
    ctx.beginPath();
    ctx.ellipse(128, 178, f === 'shock' ? 18 : 26, f === 'shock' ? 24 : 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill();
    ctx.stroke();
  } else if (f === 'talk') {
    ctx.beginPath();
    ctx.ellipse(128, 174, 18, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill();
    ctx.stroke();
  } else if (f === 'sad' || f === 'cry' || f === 'worried' || f === 'teary' || f === 'pain') {
    ctx.beginPath();
    ctx.arc(128, 192, 24, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (f === 'angry' || f === 'furious') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(102, 166, 52, 18);
    ctx.strokeRect(102, 166, 52, 18);
  } else if (f === 'smug' || f === 'evil') {
    ctx.beginPath();
    ctx.moveTo(104, 174);
    ctx.quadraticCurveTo(132, 184, 156, 164);
    ctx.stroke();
  } else if (f === 'sus' || f === 'blushing') {
    ctx.beginPath(); ctx.moveTo(106, 174); ctx.lineTo(150, 174); ctx.stroke();
  } else {
    // neutral
    ctx.beginPath();
    ctx.arc(128, 160, 24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _faceCache.set(key, tex);
  return tex;
}

function makeBox(sx, sy, sz, color, THREE, rough = 0.62) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function addHair(headMesh, spec, THREE) {
  if (!spec.hair && spec.style === 'none') return;
  const hMat = new THREE.MeshStandardMaterial({ color: spec.hair || '#2a1d17', roughness: 0.72 });
  const add = (sx, sy, sz, x, y, z, col) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      col ? new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }) : hMat
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    headMesh.add(m);
  };
  if (spec.style === 'cap') {
    const c = spec.cap || '#ef4444';
    add(1.32, 1.32, 0.42, 0, 0, 0.56, c);
    add(1.24, 0.65, 0.12, 0, 0.72, 0.38, c); // brim facing +y
  } else if (spec.style === 'beanie') {
    add(1.32, 1.32, 0.52, 0, 0, 0.52, spec.cap || '#f97316');
  } else if (spec.style === 'chef') {
    add(1.3, 1.3, 0.28, 0, 0, 0.55, '#ffffff');
    add(1.1, 1.1, 0.65, 0, 0, 0.95, '#ffffff');
  } else if (spec.style === 'headphones') {
    add(1.3, 1.3, 0.28, 0, 0, 0.52);
    add(0.18, 0.5, 0.5, -0.68, 0, 0.05, '#ef4444');
    add(0.18, 0.5, 0.5, 0.68, 0, 0.05, '#ef4444');
    add(1.42, 0.22, 0.16, 0, 0, 0.68, '#1e293b');
  } else if (spec.style === 'long' || spec.style === 'bob') {
    add(1.34, 1.32, 0.34, 0, -0.04, 0.56);
    add(1.34, 0.38, spec.style === 'long' ? 1.55 : 0.95, 0, -0.56, spec.style === 'long' ? -0.1 : 0.16);
    add(0.24, 1.1, spec.style === 'long' ? 1.35 : 0.85, -0.62, -0.08, spec.style === 'long' ? -0.05 : 0.15);
    add(0.24, 1.1, spec.style === 'long' ? 1.35 : 0.85, 0.62, -0.08, spec.style === 'long' ? -0.05 : 0.15);
  } else if (spec.style === 'ponytail') {
    add(1.32, 1.3, 0.32, 0, -0.02, 0.55);
    add(0.36, 0.48, 1.15, 0, -0.78, 0.1);
  } else if (spec.style === 'bun') {
    add(1.32, 1.3, 0.32, 0, -0.02, 0.55);
    add(0.55, 0.55, 0.55, 0, -0.72, 0.58);
  } else if (spec.style === 'spiky') {
    add(1.3, 1.25, 0.3, 0, -0.02, 0.54);
    add(0.35, 0.35, 0.45, -0.35, 0.15, 0.72);
    add(0.35, 0.35, 0.52, 0.0, 0.05, 0.76);
    add(0.35, 0.35, 0.45, 0.35, -0.1, 0.72);
  } else {
    // short / messy / glasses
    add(1.32, 1.32, 0.34, 0, -0.04, 0.55);
    add(1.32, 0.32, 0.65, 0, -0.56, 0.34);
    if (spec.style === 'glasses') {
      add(0.42, 0.1, 0.28, -0.28, 0.64, 0.06, '#111827');
      add(0.42, 0.1, 0.28, 0.28, 0.64, 0.06, '#111827');
      add(0.22, 0.08, 0.08, 0, 0.64, 0.08, '#111827');
    }
  }
}

// ---------------------------------------------------------------------------
// Custom avatars from the user's own asset bundle: assets/avatars_classic/<name>/
// avatar.json carries full R6 meshes (verts/normals/uvs/faces) + textures
// (body.png, face.png, acc_*.png). When present, the rig is built from the real
// mesh instead of the procedural palette boxes.
// ---------------------------------------------------------------------------
const _customCache = new Map();    // avatar key -> { spec, texFor }
const _faceTexCache = new Map();   // face name -> THREE.Texture
window.__TSE_FACES__ = _faceTexCache;

function assetFile(path) {
  const f = window.__ASSET_FILES__;
  if (!f) return null;
  return Object.prototype.hasOwnProperty.call(f, path) ? f[path] : null;
}

export async function loadAssetTexture(path, THREE) {
  const data = assetFile(path);
  if (!data) return null;
  const loader = new THREE.TextureLoader();
  const tex = await loader.loadAsync(data);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Roblox frame (X right, Y up, Z depth) -> engine Blender frame (X right, +Y forward, +Z up).
export const ROBLOX_TO_ENGINE = (v) => [v[0], -v[2], v[1]];

function partGeometry(p, THREE) {
  // Mesh data arrives in Roblox frame (Y up); the rig lives in engine Blender
  // frame (+Z up), so every vertex and normal goes through the same rotation.
  const pos = new Float32Array(p.verts.length * 3);
  for (let i = 0; i < p.verts.length; i++) {
    const e = ROBLOX_TO_ENGINE(p.verts[i]);
    pos[i * 3] = e[0]; pos[i * 3 + 1] = e[1]; pos[i * 3 + 2] = e[2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (p.normals && p.normals.length === p.verts.length) {
    const nor = new Float32Array(p.verts.length * 3);
    for (let i = 0; i < p.normals.length; i++) {
      const e = ROBLOX_TO_ENGINE(p.normals[i]);
      nor[i * 3] = e[0]; nor[i * 3 + 1] = e[1]; nor[i * 3 + 2] = e[2];
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  } else {
    g.computeVertexNormals();
  }
  if (p.uvs && p.uvs.length === p.verts.length) {
    g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uvs.flat(), 2));
  }
  g.setIndex(p.faces.flat());
  return g;
}

// Face decal quad in the head pivot frame: sits on the +Y (front) face of the head,
// texture upright, normal +Y so it is lit and seen from the camera side.
function faceDecalGeometry(THREE) {
  // Vertical plate on the +Y (front) face of the head, spanning the head's
  // height (neck -0.1 .. crown 1.1 in head-pivot space), normal +Y.
  const s = 0.66, y = 0.63, z0 = -0.1, z1 = 1.1;
  const g = new THREE.BufferGeometry();
  const pos = [-s, y, z0, -s, y, z1, s, y, z1, s, y, z0];
  const uv = [0, 0, 0, 1, 1, 1, 1, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}

function createCustomRig(actorName, custom, THREE) {
  const { spec, texFor } = custom;
  const root = new THREE.Group();
  root.scale.setScalar(spec.height || 1.0);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0, 3.0);
  root.add(torsoPivot);

  const pivots = { Torso: torsoPivot };
  const meshes = {};
  for (const [pname, p] of Object.entries(spec.parts)) {
    if (pname === 'Torso') continue;
    const pv = ROBLOX_TO_ENGINE(p.pivot || [0, 0, 0]);
    const pivot = new THREE.Group();
    pivot.position.set(pv[0], pv[1], pv[2]);
    torsoPivot.add(pivot);
    pivots[pname] = pivot;
  }
  const skinOf = (p) => {
    if (!p.color) return '#ffffff';
    const c = new THREE.Color();
    c.setRGB(p.color[0], p.color[1], p.color[2], THREE.SRGBColorSpace);
    return c;
  };
  // verts live in the part's CENTER frame; the pivot group sits at the joint,
  // so the mesh needs the center-minus-pivot offset inside its group.
  const centerOffset = (p) => {
    const pv = p.pivot || [0, 0, 0];
    const c = p.center || [0, 0, 0];
    return ROBLOX_TO_ENGINE([c[0] - pv[0], c[1] - pv[1], c[2] - pv[2]]);
  };
  for (const [pname, p] of Object.entries(spec.parts)) {
    // The head carries its expression separately (face decal), so it is solid skin.
    const isHead = pname === 'Head';
    const mat = new THREE.MeshStandardMaterial({
      map: !isHead && p.texture ? texFor[p.texture] || null : null,
      color: !isHead && p.texture ? '#ffffff' : skinOf(p),
      roughness: isHead ? 0.6 : 0.72,
      metalness: 0.0,
    });
    const mesh = new THREE.Mesh(partGeometry(p, THREE), mat);
    mesh.name = 'part:' + pname;
    const off = window.__TSE_NO_OFFSET__ ? [0, 0, 0] : centerOffset(p);
    mesh.position.set(off[0], off[1], off[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pivots[pname].add(mesh);
    meshes[pname] = mesh;
  }
  // Accessories (hair, hats) welded to their host part, in the host's center frame
  for (const a of spec.accessories || []) {
    const hostName = a.part in pivots ? a.part : 'Torso';
    const host = pivots[hostName];
    const mat = new THREE.MeshStandardMaterial({
      map: texFor[a.texture] || null,
      color: a.tint ? new THREE.Color(a.tint[0], a.tint[1], a.tint[2]) : '#ffffff',
      roughness: 0.75,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(partGeometry(a, THREE), mat);
    mesh.name = 'acc:' + a.id;
    const hostSpec = spec.parts[hostName];
    const off = hostSpec ? centerOffset(hostSpec) : [0, 0, 0];
    mesh.position.set(off[0], off[1], off[2]);
    mesh.castShadow = true;
    host.add(mesh);
  }
  // Expression decal on the head front (skill face system, user face assets)
  const faceDecalMat = new THREE.MeshStandardMaterial({
    map: _faceTexCache.get('neutral') || null,
    transparent: true,
    roughness: 0.55,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const faceDecal = new THREE.Mesh(faceDecalGeometry(THREE), faceDecalMat);
  pivots['Head'].add(faceDecal);

  const rarmPivot = pivots['Right Arm'];
  const handAnchor = new THREE.Group();
  handAnchor.position.set(0.5, 0.4, -1.35);
  rarmPivot.add(handAnchor);

  return {
    name: actorName,
    spec,
    custom: true,
    root,
    torsoPivot,
    torsoMesh: meshes['Torso'],
    headPivot: pivots['Head'],
    faceMat: faceDecalMat,
    faceDecal,
    larmPivot: pivots['Left Arm'],
    rarmPivot,
    handAnchor,
    llegPivot: pivots['Left Leg'],
    rlegPivot: pivots['Right Leg'],
    lastFace: 'neutral',
    bugSpots: null,
  };
}

export async function preloadCustomAvatars(bake, THREE) {
  const files = window.__ASSET_FILES__;
  if (!files) return;
  // 23 expression faces from the user's generated/ face pack
  for (const f of ['neutral', 'happy', 'joy', 'love', 'shock', 'scream', 'sad', 'cry', 'sob', 'angry',
    'furious', 'evil', 'smug', 'sus', 'worried', 'teary', 'blushing', 'dizzy', 'pain', 'terror',
    'talk', 'grin', 'blank']) {
    if (_faceTexCache.has(f)) continue;
    const tex = await loadAssetTexture(`generated/faces/${f}.png`, THREE);
    if (tex) _faceTexCache.set(f, tex);
  }
  for (const avatar of Object.values(bake.actors || {})) {
    const key = (avatar || 'kid').toLowerCase().replace(/^.*[/\\]/, '');
    if (_customCache.has(key)) continue;
    const json = assetFile(`avatars_classic/${key}/avatar.json`);
    if (!json) continue;
    let spec;
    try {
      spec = JSON.parse(json);
    } catch {
      continue;
    }
    const texFor = {};
    const texNames = new Set();
    for (const p of Object.values(spec.parts || {})) if (p.texture) texNames.add(p.texture);
    for (const a of spec.accessories || []) if (a.texture) texNames.add(a.texture);
    for (const tn of texNames) {
      const tex = await loadAssetTexture(`avatars_classic/${key}/${tn}`, THREE);
      if (tex) {
        // Roblox UVs measure v from the top of the texture; three flips by default.
        tex.flipY = false;
        tex.needsUpdate = true;
        texFor[tn] = tex;
      }
    }
    _customCache.set(key, { spec, texFor });
  }
}

export function createR6Rig(actorName, avatarName, THREE) {
  const ckey = (avatarName || 'kid').toLowerCase().replace(/^.*[/\\]/, '');
  const custom = _customCache.get(ckey);
  if (custom) return createCustomRig(actorName, custom, THREE);
  const spec = getAvatarSpec(avatarName);
  const root = new THREE.Group();
  root.scale.setScalar(spec.height || 1.0);

  // Torso pivot at z = 3.0
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0, 3.0);
  root.add(torsoPivot);

  const torsoMesh = makeBox(2.0, 1.0, 2.0, spec.shirt, THREE);
  torsoPivot.add(torsoMesh);

  // Head pivot at (0, 0, 1.0), box centre (0, 0, 0.5), size (1.2, 1.2, 1.2)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0, 1.0);
  torsoPivot.add(headPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin, roughness: 0.6 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture('neutral', spec.skin, THREE),
    roughness: 0.55,
  });
  // BoxGeometry face order: +X, -X, +Y (front in Blender!), -Y, +Z, -Z
  const headGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
  const headMesh = new THREE.Mesh(headGeo, [skinMat, skinMat, faceMat, skinMat, skinMat, skinMat]);
  headMesh.position.set(0, 0, 0.55);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);
  addHair(headMesh, spec, THREE);

  // Left Arm: pivot (-1.0, 0, 0.5), centre (-0.5, 0, -0.5)
  const larmPivot = new THREE.Group();
  larmPivot.position.set(-1.0, 0, 0.5);
  torsoPivot.add(larmPivot);
  const larmMesh = makeBox(1.0, 1.0, 2.0, spec.skin, THREE);
  larmMesh.position.set(-0.5, 0, -0.5);
  const lsleeve = makeBox(1.03, 1.03, 0.8, spec.shirt, THREE);
  lsleeve.position.set(-0.5, 0, 0.1);
  larmPivot.add(larmMesh, lsleeve);

  // Right Arm: pivot (1.0, 0, 0.5), centre (0.5, 0, -0.5)
  const rarmPivot = new THREE.Group();
  rarmPivot.position.set(1.0, 0, 0.5);
  torsoPivot.add(rarmPivot);
  const rarmMesh = makeBox(1.0, 1.0, 2.0, spec.skin, THREE);
  rarmMesh.position.set(0.5, 0, -0.5);
  const rsleeve = makeBox(1.03, 1.03, 0.8, spec.shirt, THREE);
  rsleeve.position.set(0.5, 0, 0.1);
  const handAnchor = new THREE.Group();
  handAnchor.position.set(0.5, 0.4, -1.35);
  rarmPivot.add(rarmMesh, rsleeve, handAnchor);

  // Left Leg: pivot (-0.5, 0, -1.0), centre (0, 0, -1.0)
  const llegPivot = new THREE.Group();
  llegPivot.position.set(-0.5, 0, -1.0);
  torsoPivot.add(llegPivot);
  const llegMesh = makeBox(1.0, 1.0, 2.0, spec.pants, THREE);
  llegMesh.position.set(0, 0, -1.0);
  llegPivot.add(llegMesh);

  // Right Leg: pivot (0.5, 0, -1.0), centre (0, 0, -1.0)
  const rlegPivot = new THREE.Group();
  rlegPivot.position.set(0.5, 0, -1.0);
  torsoPivot.add(rlegPivot);
  const rlegMesh = makeBox(1.0, 1.0, 2.0, spec.pants, THREE);
  rlegMesh.position.set(0, 0, -1.0);
  rlegPivot.add(rlegMesh);

  return {
    name: actorName,
    spec,
    root,
    torsoPivot,
    torsoMesh,
    headPivot,
    faceMat,
    larmPivot,
    rarmPivot,
    handAnchor,
    llegPivot,
    rlegPivot,
    lastFace: 'neutral',
    bugSpots: null,
  };
}

function setBlenderEuler(obj, eul, order) {
  // Blender Euler (rx, ry, rz) with intrinsic order 'XYZ' = Rz * Ry * Rx -> Three.js 'ZYX'
  // Blender 'XZY' = Ry * Rz * Rx -> Three.js 'YZX'
  const map = { XYZ: 'ZYX', XZY: 'YZX', ZYX: 'XYZ', YXZ: 'ZXY', YZX: 'XZY', ZXY: 'YXZ' };
  const tOrder = map[order] || 'ZYX';
  obj.rotation.set(eul[0], eul[1], eul[2], tOrder);
}

export function updateR6Rig(rig, st, jointOrder, THREE) {
  if (!st || st.vis === false) {
    rig.root.visible = false;
    return;
  }
  rig.root.visible = true;
  rig.root.position.set(st.loc[0], st.loc[1], st.loc[2]);
  rig.root.rotation.set(0, 0, st.yaw || 0);

  const j = st.joints || {};
  if (j['Torso']) setBlenderEuler(rig.torsoPivot, j['Torso'], jointOrder['Torso'] || 'XYZ');
  if (j['Head']) setBlenderEuler(rig.headPivot, j['Head'], jointOrder['Head'] || 'XYZ');
  if (j['Left Arm']) setBlenderEuler(rig.larmPivot, j['Left Arm'], jointOrder['Left Arm'] || 'XZY');
  if (j['Right Arm']) setBlenderEuler(rig.rarmPivot, j['Right Arm'], jointOrder['Right Arm'] || 'XZY');
  if (j['Left Leg']) setBlenderEuler(rig.llegPivot, j['Left Leg'], jointOrder['Left Leg'] || 'XZY');
  if (j['Right Leg']) setBlenderEuler(rig.rlegPivot, j['Right Leg'], jointOrder['Right Leg'] || 'XZY');

  const face = st.face || 'neutral';
  if (face !== rig.lastFace) {
    if (rig.custom) {
      const tex = _faceTexCache.get(face);
      if (tex) rig.faceMat.map = tex;
    } else {
      rig.faceMat.map = getFaceTexture(face, rig.spec.skin, THREE);
    }
    rig.faceMat.needsUpdate = true;
    rig.lastFace = face;
  }

  const girth = st.girth || 0;
  rig.torsoMesh.scale.set(1 + girth * 0.65, 1 + girth * 0.95, 1);
}
