# Pet pipeline (the mascot's clips)

- `clips.json` lists which dsh-pet clips are used, with each clip's role, weight, crop window and trim point.
- `build.py` encodes them into `assets/pet/*.mp4` (stacked alpha: premultiplied colour on top, matte below; H.264, bt709, limited range). It also writes `poster.webp` and `manifest.json`, and embeds the manifest into `assets/js/pet.js`.
  ```
  python3 -I tools/pet/build.py --src /path/to/dsh-pet/dsh-pet/assets/webm      # needs ffmpeg with libvpx-vp9 + libx264
  ```
- To add a clip: add an entry to `clips.json`, then re-run `build.py`. Roles the engine knows: `idle`, `ambient`, `click`, `click-many`, `drag`, `sleep-start`, `sleep-loop`, `sleep-end`, `note`, `celebrate`.
- `test.html` is a standalone page with API buttons. Debug flags:
  - `?petdebug=1`: short timers, plus `window.__pet` for inspection.
  - `&petsleep=N`: fall asleep after N seconds without input.
  - `&petnight=1`: start asleep.
  - `&petquiet=1`: no ambient actions.
  - `&petnogl=1`: simulate a WebGL failure.
- Licence of the clips and of the derived files: see `assets/pet/CREDITS.md` (CC BY-NC-SA 4.0, non-commercial).
