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
