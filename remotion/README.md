# Farter — Remotion video editing

[Remotion](https://www.remotion.dev) lets you build videos **programmatically**
with React and render them to MP4. This folder is a self-contained Remotion
project; it does not depend on the Rails app and runs on its own with Node.js.

## What Remotion is (and isn't)

- ✅ Great for: intros/outros, burned-in captions/subtitles, lower-thirds,
  logos/watermarks, trimming, stitching clips together, resizing to vertical,
  and **data-driven / templated** videos (one video per row of data).
- ❌ Not a drag-and-drop timeline editor (Premiere/CapCut), and it does not
  auto-edit footage. You define the composition; Remotion renders it.

## Requirements

- Node.js 18+ (this repo is verified on Node 22).
- No system `ffmpeg` needed — Remotion bundles its own. On first render it also
  downloads a headless Chromium shell automatically.

## Setup

```bash
cd remotion
npm install
```

## Preview in the browser (live editor)

```bash
npm run dev          # opens Remotion Studio at http://localhost:3000
```

You can tweak every prop live in the right-hand sidebar.

## Compositions included

| ID              | What it does                                              | Needs your video? |
| --------------- | --------------------------------------------------------- | ----------------- |
| `Intro`         | Animated branded title card (fully generated)             | No                |
| `CaptionedClip` | Plays your clip with a burned-in caption; supports trim   | Yes               |
| `StitchClips`   | intro → your clip → outro, joined into one video          | Yes               |

## Using your own videos

1. Put a file in `remotion/public/`, e.g. `remotion/public/input.mp4`.
2. Reference it by name in the composition props (`src` / `clipSrc`), which
   resolve via Remotion's `staticFile()`.
3. Set the composition `width`/`height` in `src/Root.tsx` to match your footage
   (e.g. 1080×1920 for vertical Reels/TikTok).

> `public/*.mp4|mov|webm` is gitignored so your media isn't committed by
> accident. Remove those lines in `.gitignore` if you want to check a sample in.

## Render to MP4

```bash
npm run render:intro       # -> out/intro.mp4  (works with no assets)
npm run render:captioned   # -> out/captioned.mp4  (needs public/input.mp4)
npm run render:stitch      # -> out/stitched.mp4   (needs public/input.mp4)
```

Or the raw CLI, which lets you override any prop:

```bash
npx remotion render Intro out/intro.mp4 \
  --props='{"title":"Hello","subtitle":"World","accentColor":"#22c55e"}'

# Trim: start the captioned clip 2 seconds (60 frames @ 30fps) in
npx remotion render CaptionedClip out/captioned.mp4 \
  --props='{"src":"input.mp4","caption":"Live from the field","startFrom":60}'
```

## Common recipes

- **Trim a clip:** set `startFrom` (frames) on `CaptionedClip`, and change the
  composition `durationInFrames` to the length you want to keep.
- **Resize to vertical:** change the composition `width`/`height` to 1080×1920.
  Combine with `object-fit` styling on `OffthreadVideo` to fill/letterbox.
- **Add captions over time:** split your text into multiple `<Sequence>`s with
  different `from`/`durationInFrames`, or look at `@remotion/captions` for SRT
  and auto-generated subtitles.

## Wiring this into the Rails app (optional, later)

The typical pattern is to keep this as a **render service**: Rails receives an
upload, writes the file into `remotion/public/`, then shells out to
`npx remotion render …` (or calls `@remotion/renderer` from a small Node
script) and serves the resulting MP4. For scale, run renders in a background
job (Sidekiq/ActiveJob) or on Remotion Lambda. Say the word and I'll build that
bridge.
