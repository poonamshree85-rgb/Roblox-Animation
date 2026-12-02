# Town Story: "In this town… the maze eats kids."

A 30-second vertical (1080x1920, 24 fps) animated short rendered with the
town-story-engine skill: scripted beats, staged Roblox-style blocky characters,
word-per-word captions, synthesized voiceover, sound effects and a music bed.

## Files
- `maze_kids_30s.mp4` — the film (30.00 s, H.264 + AAC, 1080x1920)
- `voiceover_generated.mp3` — the synthesized voiceover track (raw, pre-mix)
- `voiceover_script.txt` — the exact narration words

## The story (7 beats)
1. `maze_gate` (dusk) — milo dares and hops the gate; dex and jax wave him in
2. `maze_hall` (day) — he runs the corridors while the walls swallow his name
3. `maze_deadend` — he backs into the dead end; shock close-up
4. `maze_gate` — outside, dex and jax scream his name at the gate
5. `maze_exit` — the floor spits him out, chewed and burped clean
6. `maze_exit` — friends reunion at the exit gap
7. `maze_aerial` — top-down reveal: the maze always gets a taste

## Re-rendering
Everything lives in `work/town-story-engine/` (git-ignored: ~1 GB of frames).
From the repo root:

    cd work/town-story-engine
    export LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp FONTCONFIG_PATH=/tmp/fonts \
           HOME=/tmp CHROME_BIN=/tmp/chromium PATH=$HOME/bin:$PATH
    python3 make_video.py check maze_kids     # staging must end at 0 problem(s)
    python3 make_video.py final maze_kids --jobs 2

Notes:
- Chromium (sparticuz build) + swiftshader libs must sit in /tmp with the
  swiftshader `.so` files directly in /tmp (that is where @sparticuz/chromium
  extracts them); `--use-angle=swiftshader` fails without that layout.
- The voice was synthesized with the platform voice studio (the user's
  Fish-Audio key host is unreachable from this sandbox); word timings come from
  `make_video.py voice maze_kids --target 30` (pocketsphinx force-alignment).
- The maze sets (`maze_gate/hall/deadend/exit/aerial`) are geometry in
  `bounce/render/sets.js` + catalogs in `bounce/render/setlib/*.json`.