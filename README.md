# Bead pattern studio

A browser app for designing beaded bracelets and wristbands: a procedural and hand-drawn pattern
generator on a grid, with a 3D view and a bead-by-bead maker mode for making the real thing.

No build step and no dependencies to install. It is plain ES modules, and three.js is loaded from a CDN.

## Run it

Browsers block ES modules on `file://`, so serve the folder:

```
python -m http.server 8765
```

Then open http://localhost:8765.

## Features

- **Layers:** stacked pattern layers (stripes, motifs, symmetry, scripts and more) plus hand edits on top.
- **Pattern language:** write ancient and tribal patterns as text, plus a random geometry generator.
- **Tile grid:** paint a small tile with brushes and mirror painting; it repeats down the band
  (straight, mirrored, flipped, half turn, kaleidoscope, half drop, brick).
- **Five engines:** wave function collapse, reaction-diffusion, knotwork and Truchet tiles,
  paper marbling, and patchwork quilt.
- **Colour harmony:** a perceptual (OKLCH) colour plane, ten harmony rules, placement that gives touching colours
  the most contrast, and a "fix low contrast" action.
- **3D view:** wrap the pattern around a wrist, or view it flat.
- **Maker mode:** step through the bracelet one bead at a time.
- **Keyboard shortcuts:** press `?` in the app for the full list.

## Showcase

Every example is made by one of the five engines, wrapped as a cuff on a 16 cm wrist. Click a picture for the full-size render,
or the MP4 link for an 8 second turntable. The flat pictures show the whole chart as a straight band.

### Wave function collapse

Learns a small sample (or your own tile) and grows a new pattern with the same local rules.

| Grown maze | Grown kilim |
|---|---|
| [![Grown maze turntable](showcase/wfcmaze-turntable.gif)](showcase/wfcmaze-cuff.png) | [![Grown kilim turntable](showcase/wfckilim-turntable.gif)](showcase/wfckilim-cuff.png) |
| [MP4 turntable](showcase/wfcmaze-turntable.mp4) · [flat chart](showcase/wfcmaze-flat.png) | [MP4 turntable](showcase/wfckilim-turntable.mp4) · [flat chart](showcase/wfckilim-flat.png) |

### Reaction-diffusion

Simulates two chemicals growing coral, spots, mazes and fingerprints.

| Living coral | Grown spots |
|---|---|
| [![Living coral turntable](showcase/coral-turntable.gif)](showcase/coral-cuff.png) | [![Grown spots turntable](showcase/leopardrd-turntable.gif)](showcase/leopardrd-cuff.png) |
| [MP4 turntable](showcase/coral-turntable.mp4) · [flat chart](showcase/coral-flat.png) | [MP4 turntable](showcase/leopardrd-turntable.mp4) · [flat chart](showcase/leopardrd-flat.png) |

### Knotwork and Truchet tiles

Random tiles whose lines always join up, coloured so neighbouring areas stay distinct.

| Truchet arcs | Knotwork |
|---|---|
| [![Truchet arcs turntable](showcase/truchet-turntable.gif)](showcase/truchet-cuff.png) | [![Knotwork turntable](showcase/celtic-turntable.gif)](showcase/celtic-cuff.png) |
| [MP4 turntable](showcase/truchet-turntable.mp4) · [flat chart](showcase/truchet-flat.png) | [MP4 turntable](showcase/celtic-turntable.mp4) · [flat chart](showcase/celtic-flat.png) |

### Paper marbling

Ink drops on water, then combed, waved or swirled.

| Marbled paper | Marbled swirls |
|---|---|
| [![Marbled paper turntable](showcase/marbled-turntable.gif)](showcase/marbled-cuff.png) | [![Marbled swirls turntable](showcase/swirls-turntable.gif)](showcase/swirls-cuff.png) |
| [MP4 turntable](showcase/marbled-turntable.mp4) · [flat chart](showcase/marbled-flat.png) | [MP4 turntable](showcase/swirls-turntable.mp4) · [flat chart](showcase/swirls-flat.png) |

### Patchwork quilt

Blocks split again and again, each filled with triangles, stripes, bull's-eyes or checks.

| Patchwork quilt |
|---|
| [![Patchwork quilt turntable](showcase/quilt-turntable.gif)](showcase/quilt-cuff.png) |
| [MP4 turntable](showcase/quilt-turntable.mp4) · [flat chart](showcase/quilt-flat.png) |

The renders are made by [tools/showcase](tools/showcase).

## Files

| File | Purpose |
|---|---|
| `index.html`, `css/app.css` | Page and styles |
| `js/app.js` | UI and interaction |
| `js/gen.js` | Layers, recipes and rendering |
| `js/engines.js` | The five pattern engines |
| `js/color.js` | Colour science and palette tools |
| `js/lang.js` | Pattern language |
| `js/maker.js` | Bead-by-bead maker mode |
| `js/view3d.js` | 3D view |
| `js/chart.js`, `js/core.js` | Chart drawing and shared helpers |
| `showcase/`, `tools/showcase/` | Example renders, and the scripts that make them |

## License

[MIT](LICENSE): free to use, copy, modify and share.
