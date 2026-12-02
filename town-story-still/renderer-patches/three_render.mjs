/**
 * Zero-dependency Node.js + Headless Chromium CDP driver for Town Story Engine (Three.js).
 * Uses Page.setDocumentContent with Blob-inlined ES modules so it works even when localhost/127.0.0.1 is blocked.
 */
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      opts[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
    } else {
      pos.push(argv[i]);
    }
  }
  return { bakePath: path.resolve(pos[0]), outDir: path.resolve(pos[1]), opts };
}

function findChrome() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  for (const cmd of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      const p = execSync(`which ${cmd}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      if (p) return p;
    } catch {}
  }
  for (const p of ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser']) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chromium/Chrome binary found. Set CHROME_BIN.');
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = new URL(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.buf = Buffer.alloc(0);
  }
  async connect() {
    await new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString('base64');
      this.sock = net.createConnection(Number(this.wsUrl.port), this.wsUrl.hostname, () => {
        this.sock.write(
          `GET ${this.wsUrl.pathname}${this.wsUrl.search} HTTP/1.1\r\n` +
          `Host: ${this.wsUrl.host}\r\n` +
          `Upgrade: websocket\r\nConnection: Upgrade\r\n` +
          `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
        );
      });
      let upgraded = false;
      this.sock.on('data', (chunk) => {
        this.buf = Buffer.concat([this.buf, chunk]);
        if (!upgraded) {
          const idx = this.buf.indexOf('\r\n\r\n');
          if (idx === -1) return;
          upgraded = true;
          this.buf = this.buf.subarray(idx + 4);
          resolve();
        }
        this._drain();
      });
      this.sock.on('error', reject);
    });
  }
  _drain() {
    while (this.buf.length >= 2) {
      const b0 = this.buf[0];
      const b1 = this.buf[1];
      const opcode = b0 & 0x0f;
      let len = b1 & 0x7f;
      let off = 2;
      if (len === 126) {
        if (this.buf.length < 4) return;
        len = this.buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        if (this.buf.length < 10) return;
        len = Number(this.buf.readBigUInt64BE(2));
        off = 10;
      }
      if (this.buf.length < off + len) return;
      const payload = this.buf.subarray(off, off + len);
      this.buf = this.buf.subarray(off + len);
      if (opcode === 0x8) { this.sock.end(); return; }
      if (opcode === 0x9) { this._sendFrame(0xA, payload); continue; }
      if (opcode === 0x1) {
        const msg = JSON.parse(payload.toString('utf8'));
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
        }
      }
    }
  }
  _sendFrame(opcode, data) {
    const payload = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
    const mask = crypto.randomBytes(4);
    let hdr;
    if (payload.length < 126) {
      hdr = Buffer.alloc(2);
      hdr[0] = 0x80 | opcode;
      hdr[1] = 0x80 | payload.length;
    } else if (payload.length < 65536) {
      hdr = Buffer.alloc(4);
      hdr[0] = 0x80 | opcode;
      hdr[1] = 0x80 | 126;
      hdr.writeUInt16BE(payload.length, 2);
    } else {
      hdr = Buffer.alloc(10);
      hdr[0] = 0x80 | opcode;
      hdr[1] = 0x80 | 127;
      hdr.writeBigUInt64BE(BigInt(payload.length), 2);
    }
    const masked = Buffer.allocUnsafe(payload.length);
    for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i & 3];
    this.sock.write(Buffer.concat([hdr, mask, masked]));
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this._sendFrame(0x1, JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.sock.destroy(); } catch {}
  }
}

let NO_OFFSET = false;
function buildStandaloneHtml(bakeJsonStr, W, H, look, quality, assetFiles) {
  const threeCode = fs.readFileSync(path.join(__dirname, 'vendor/three.module.js'), 'utf8');
  const r6Code = fs.readFileSync(path.join(__dirname, 'r6.js'), 'utf8');
  const setsCode = fs.readFileSync(path.join(__dirname, 'sets.js'), 'utf8');
  const sceneHtml = fs.readFileSync(path.join(__dirname, 'scene.html'), 'utf8');
  const m = sceneHtml.match(/<script type="module">([\s\S]*?)<\/script>/);
  let mainCode = m[1]
    .replace("import * as THREE from './vendor/three.module.js';", "const THREE = await import(window.__MOD_THREE__);")
    .replace("import { createR6Rig, updateR6Rig } from './r6.js';", "const { createR6Rig, updateR6Rig, preloadCustomAvatars } = await import(window.__MOD_R6__);")
    .replace("import { lookFor, buildSet, createPropMesh } from './sets.js';", "const { lookFor, buildSet, createPropMesh, preloadSetTextures } = await import(window.__MOD_SETS__);")
    .replace("const qs = new URLSearchParams(location.search);", "const qs = new URLSearchParams(window.__QUERY_STR__);")
    .replace("const bake = await (await fetch('/bake.json')).json();",
      "const bake = window.__BAKE_DATA__;\n  await preloadCustomAvatars(bake, THREE);\n  await preloadSetTextures(THREE);");

  const safeJson = (s) => JSON.stringify(s).replace(/<\//g, '<\\/');
  const qStr = `res=${W}x${H}&look=${encodeURIComponent(look || '')}&quality=${encodeURIComponent(quality || 'preview')}`;

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>html, body { margin: 0; padding: 0; overflow: hidden; background: #000; width: 100%; height: 100%; } canvas { display: block; width: 100%; height: 100%; }</style>
</head>
<body>
<script>
  window.__QUERY_STR__ = ${safeJson(qStr)};
  window.__ASSET_FILES__ = ${safeJson(assetFiles || {})};
  window.__TSE_NO_OFFSET__ = ${NO_OFFSET};
  window.__BAKE_DATA__ = ${bakeJsonStr.replace(/<\//g, '<\\/')};
  const mkBlob = (s) => URL.createObjectURL(new Blob([s], { type: 'application/javascript' }));
  window.__MOD_THREE__ = mkBlob(${safeJson(threeCode)});
  window.__MOD_R6__ = mkBlob(${safeJson(r6Code)});
  window.__MOD_SETS__ = mkBlob(${safeJson(setsCode)});
</script>
<script type="module">
${mainCode}
</script>
</body>
</html>`;
}

async function main() {
  const { bakePath, outDir, opts } = parseArgs(process.argv.slice(2));
  const [W, H] = (opts.res || '540x960').split('x').map(Number);
  fs.mkdirSync(outDir, { recursive: true });
  const bakeJsonStr = fs.readFileSync(bakePath, 'utf8');
  const bake = JSON.parse(bakeJsonStr);
  const totalFrames = bake.frames.length;

  // Inline the user's asset bundle (avatar meshes/textures, face pack, grass texture)
  // so the standalone page can build real custom avatars instead of palette boxes.
  const mime = (p) => (p.endsWith('.png') ? 'image/png'
    : /\.(jpe?g)$/.test(p) ? 'image/jpeg'
    : p.endsWith('.json') ? 'application/json' : 'application/octet-stream');
  const assetsDir = opts.assets || process.env.TSE_ASSETS_DIR || path.join(__dirname, '..', '..', 'assets');
  const assetFiles = {};
  const addText = (p) => { try { assetFiles[p] = fs.readFileSync(path.join(assetsDir, p), 'utf8'); } catch {} };
  const addBin = (p) => {
    try { assetFiles[p] = 'data:' + mime(p) + ';base64,' + fs.readFileSync(path.join(assetsDir, p)).toString('base64'); } catch {}
  };
  for (const n of new Set(Object.values(bake.actors || {}).map((a) => (a || 'kid').toLowerCase().replace(/^.*[/\\]/, '')))) {
    const dir = path.join(assetsDir, 'avatars_classic', n);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const rel = `avatars_classic/${n}/${f}`;
      if (f.endsWith('.json')) addText(rel); else addBin(rel);
    }
  }
  const facesDir = path.join(assetsDir, 'generated', 'faces');
  if (fs.existsSync(facesDir)) {
    for (const f of fs.readdirSync(facesDir)) if (f.endsWith('.png')) addBin('generated/faces/' + f);
  }
  addBin('textures/grass_col.jpg');
  console.log(`ASSETS inlined: ${Object.keys(assetFiles).length} files`);
  let fStart = 1, fEnd = totalFrames;
  if (opts.frames) {
    const [a, b] = opts.frames.split('-').map(Number);
    fStart = Math.max(1, a);
    fEnd = Math.min(totalFrames, b);
  }

  NO_OFFSET = Boolean(opts.noOffset) || process.env.TSE_NO_OFFSET === '1';
  const html = buildStandaloneHtml(bakeJsonStr, W, H, opts.look || '', opts.quality || 'preview', assetFiles);
  const userDataDir = fs.mkdtempSync('/tmp/tse-chrome-');
  const chromeBin = findChrome();
  const chrome = spawn(chromeBin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu-sandbox',
    '--enable-webgl',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${W},${H}`,
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsPort = await new Promise((resolve, reject) => {
    let errLog = '';
    const onData = (d) => {
      errLog += d.toString();
      const m = errLog.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/);
      if (m) resolve(Number(m[1]));
    };
    chrome.stderr.on('data', onData);
    chrome.stdout.on('data', onData);
    chrome.on('exit', (c) => reject(new Error(`Chrome exited ${c}: ${errLog.slice(-600)}`)));
  });

  const targets = await (await fetch(`http://127.0.0.1:${wsPort}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();

  try {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: W, height: H, deviceScaleFactor: 1, mobile: false,
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    const tree = await cdp.send('Page.getFrameTree');
    await cdp.send('Page.setDocumentContent', { frameId: tree.frameTree.frame.id, html });

    const doDump = async () => {
      await new Promise((r) => setTimeout(r, 100));
      const dumpExpr = `(() => {
        const out = {};
        for (const [n, r] of Object.entries(window.__RIGS__ || {})) {
          r.root.updateWorldMatrix(true, true);
          const items = [];
          r.root.traverse((o) => {
            if (!o.isMesh) return;
            const e = o.matrixWorld.elements.map((x) => +x.toFixed(2));
            const rot = [o.rotation.x, o.rotation.y, o.rotation.z].map((x) => +x.toFixed(2));
            const pos = o.position.toArray().map((x) => +x.toFixed(2));
            items.push({ name: o.name || 'mesh', verts: o.geometry.attributes.position.count, local: pos, rot, world: e });
          });
          out[n] = items;
        }
        return out;
      })()`;
      const r = await cdp.send('Runtime.evaluate', { expression: dumpExpr, returnByValue: true });
      console.log('DUMP ' + JSON.stringify(r.result.value));
    };
    if (process.env.TSE_DUMP) await doDump();
    for (let k = 0; k < 200; k++) {
      const r = await cdp.send('Runtime.evaluate', { expression: 'Boolean(window.__ENGINE_READY__)', returnByValue: true });
      if (r.result?.value) break;
      const err = await cdp.send('Runtime.evaluate', { expression: 'window.__ENGINE_ERROR__ || ""', returnByValue: true });
      if (err.result?.value) throw new Error('Scene init error: ' + err.result.value);
      await new Promise((r) => setTimeout(r, 50));
    }

    for (let f = fStart; f <= fEnd; f++) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.renderFrame(${f - 1})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (process.env.TSE_DUMP && f === fEnd) await doDump();
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(outDir, String(f).padStart(4, '0') + '.png');
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
    }
    console.log(`RENDERED ${fEnd - fStart + 1} frames -> ${outDir}`);
  } finally {
    cdp.close();
    chrome.kill('SIGKILL');
    setTimeout(() => { try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {} }, 200);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
