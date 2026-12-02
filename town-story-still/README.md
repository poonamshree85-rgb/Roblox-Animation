# town-story-still

A rendered still of the town's boy, made with the **town-story-engine** skill
(`town-story-engine-claude-web.zip` in the repo root) plus the personal asset
bundles from this repo.

## What's in here

| file | what it is |
|---|---|
| `boy_still.png` | the deliverable: 1080x1920 still of the boy (avatar `ben`) waving, happy face, park set |
| `boy_still.py` | the bounce-engine scene that produces it (pose, face, camera, set) |
| `render_still.sh` | one command to re-render it |
| `renderer-patches/` | the four renderer files this still needed changed (see below) |

## How the still was made

1. Unzipped the skill (`town-story-engine-claude-web.zip`) and all asset zips:
   `all sstt not avaters.zip` (fonts / generated faces / sfx / textures / models /
   cast lineup), `assts 2 full.zip` + `assts 2 half avater1.zip` (28 Roblox avatars),
   `anims.zip` (r6/r15 keyframes), `generated.zip`.
2. Laid them out the way the skill expects:
   `<skill>/assets/{fonts,generated,sfx,textures,models,anims,cast_lineup.jpg}` and
   `<skill>/assets/avatars_classic/<name>/{avatar.json,body.png,face.png,acc_*.png}`.
3. The skill's Three.js renderer only knew its procedural palette cast, so
   `renderer-patches/` teaches it to build **real custom avatars** from your bundles:
   - `r6.js` — loads `avatar.json` R6 meshes (verts/normals/uvs/faces), converts the
     Roblox Y-up frame to the engine's Blender frame (+Z up), fixes Roblox UV `flipY`,
     welds accessory meshes (hair/hats), and uses `generated/faces/*.png` as the head
     expression decal;
   - `three_render.mjs` — inlines the needed asset files (avatar bundle + face pack +
     grass texture) into the standalone render page;
   - `sets.js` — textures the ground with `textures/grass_col.jpg` instead of
     procedural studs;
   - `scene.html` — exposes the rig list for debugging.
4. Rendered one settled frame through the engine (spring-baked pose, headless
   Chromium + SwiftShader), at `--res 1080x1920 --quality final`.

## Assets used in the still

- `ben` avatar: mesh from `avatar.json`, `body.png` (orange tee / shorts texture),
  hair accessory mesh + `acc_119537025570923.png`
- `generated/faces/happy.png` — the smiley expression
- `textures/grass_col.jpg` — park ground
- the skill's procedural `park` set (path, pines, clouds, sky, sun shadows)

Not needed for a single still: `fonts/` + `sfx/` + `anims/` (video pipeline:
captions, foley, motion) and `models/` (those meshes are already embedded in each
`avatar.json`). They're all in place in the local skill tree for making full
"In this town..." shorts later.

## Re-rendering

`render_still.sh` expects the skill unzipped next to this folder (or pass its path):

```bash
./render_still.sh ./town-story-engine     # copies patches + scene in, renders 1080x1920
```

Requirements: Python 3 with Pillow/numpy (bake + post), Node.js, and a Chromium for
`CHROME_BIN` (the npm package `@sparticuz/chromium` works; export its lib dir in
`LD_LIBRARY_PATH`). Output: `<skill>/bounce/out/boy_still/frames/0024.png`.

## Variations

Edit `boy_still.py`: swap `avatar="ben"` for `dex` / `kai` / `jax` / `remy` / `milo`
(any of the 28 bundled avatars), change `a.face(0.0, "happy")` to any of the 23 face
names, change `set_name="park"` to any of the 20 sets, or restage the pose dict.