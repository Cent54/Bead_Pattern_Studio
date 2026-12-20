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
- **Pattern language:** write patterns as text. 33 styles write scripts for you: eight ancient and tribal styles,
  five African beadwork styles (Ndebele blocks, Ndebele houses and razor blades, Zulu love letters, Maasai collar
  blocks, Kenyan shield and flag colours) and twenty loom-band styles (confetti, diamond chains, little flowers, Aztec medallions, snowflakes, plaits,
  tartan, scrolls, rainbow chevrons, zigzags, ring chains, rosettes, daisies, squares and keys, feathers,
  God's eyes, hexagon chains, staircases, folk embroidery and narrow 5-wide bands). Plus a random geometry generator
  with 22 kinds, including target rings, star bands, waves, chevrons, argyle, spirals, tartan setts, halftone dots,
  carpet fractals and fish scales.
- **Name bracelets:** type a name and pick a style (hearts, stars, plain, all the way round, letters down the band,
  Kenyan colours, Maasai blocks), or ask for 12 ideas.
- **Hidden messages:** Morse code or binary in bead colours. The layer card prints the key and reads the finished
  chart back, so you can check the message survives.
- **Flags and team colours:** ten flags (Kenya, Uganda, Tanzania, Rwanda, Ethiopia, South Africa, Ghana, Nigeria,
  South Sudan, Jamaica), club and school colour pairs, and your own saved teams. Make a flag band or a team band
  (hoops, stripes, chevrons, checks, diamonds) with the team's name on it.
- **Kenyan and African beadwork:** a Kenyan & Maasai motif library (shields, acacia, cow, mountain, sun, hut,
  collar, ladder, diamond eye), colour rules and the meanings most often given for Maasai, Kenyan flag, Ndebele and
  Zulu work, and a "Check my design" button that tests a design against those rules.
- **Size calculator:** bracelet, cuff, anklet, choker, collar, headband, ring, belt or keyring; measure in cm or
  inches, and it sets rows and columns for your bead and stitch.
- **Shopping list:** beads to buy per colour with spare (%), how many bracelets you are making, grams and packs,
  copied as text or downloaded as a spreadsheet (CSV).
- **How it joins:** shows the end of the band next to its start, finds the pattern's repeat, and offers to set the
  length so the repeat joins cleanly around the wrist.
- **12 ideas at a time:** every generator can show a dozen designs to pick from, in its own colours or yours
  (“Keep my colours”), and save them side by side as one collection sheet.
- **Tile grid:** paint a small tile with brushes and mirror painting; it repeats down the band
  (straight, mirrored, flipped, half turn, kaleidoscope, half drop, brick).
- **Fifteen engines:** wave function collapse, reaction-diffusion, knotwork and Truchet tiles,
  paper marbling, patchwork quilt, stained glass, contour lines, frost and lightning, life-like automata,
  climbing vines, ripples and quasicrystals, twisted cords, sandpiles, hitomezashi stitches and perfect mazes.
- **Colour harmony:** a perceptual (OKLCH) colour plane, ten harmony rules, placement that gives touching colours
  the most contrast, and a "fix low contrast" action.
- **25 colourways**, including folk red, trade beads, black and gold, violet night, teal and gold, lilac and fern,
  Maasai, Kenya flag, Ndebele brights and Zulu love letter.
- **3D view:** wrap the pattern around a wrist, or view it flat.
- **Maker mode:** step through the bracelet one bead at a time.
- **Keyboard shortcuts:** press `?` in the app for the full list.

## Loom-band generators

Each band below was written by one of the twenty loom-band styles; every click writes a new one.

![Twenty loom-band generators](showcase/collections/all-loom-band-styles.jpg)

Collection sheets (Export → Collection sheet, or “Save as sheet” under 12 ideas) put a dozen designs from one
style side by side in one set of colours:

| | |
|---|---|
| ![Folk embroidery](showcase/collections/folk.jpg) | ![Little flowers](showcase/collections/blossom.jpg) |
| ![Rainbow chevrons](showcase/collections/rainbow.jpg) | ![God's eyes](showcase/collections/ojo.jpg) |

![Diamond and ring chains](showcase/collections/chain.jpg)

### New in the pattern language

```
s = snow:B/C | daisy(6):E/D | rosette:C/D/E    # new shapes, picked at random
repeat s gap(1) dot:D@rand gap(1)              # @rand drops a shape anywhere across the band
middle diamond(rings, n=4):B/C/D/E             # rings cycle through up to six colours
mirror along                                   # copy the first half onto the second (or across, both)
```

New shapes: `flower` (diag, pointed, open), `snow`, `ring`, `hex`, `braid`, `plaid`, `scroll`, `rosette`, `daisy`,
`box`, `feather`, `stair`.

## Ten more engines and ten more geometry generators

![Ten more pattern engines](showcase/collections/new-engines.jpg)

![Ten more geometry generators](showcase/collections/new-geometry.jpg)

## Kenyan and African beadwork

![Kenyan and African designs](showcase/collections/kenyan-african.jpg)

| | |
|---|---|
| ![Maasai collar blocks](showcase/collections/maasai.jpg) | ![Zulu love letters](showcase/collections/zulu.jpg) |

![Ndebele houses and razor blades](showcase/collections/ndebele-houses.jpg)

Colour meanings differ between families, regions and generations; the app gives the ones most often told and
says so. The designs are written by generators from simple traditional shapes, not copied from any one piece.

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
| `js/engines.js` | The fifteen pattern engines |
| `js/extras.js` | Names, hidden messages, flags and teams, size calculator, shopping maths, join check, colour rules |
| `js/color.js` | Colour science and palette tools |
| `js/lang.js` | Pattern language |
| `js/maker.js` | Bead-by-bead maker mode |
| `js/view3d.js` | 3D view |
| `js/chart.js`, `js/core.js` | Chart drawing and shared helpers |
| `showcase/`, `tools/showcase/` | Example renders, and the scripts that make them |

## Many designs on one tube

A long tube lying on the floor, wrapped with 12 to 17 different designs from the library, rendered with the app's own bead model.
Each tube is shown from five camera angles. Click a picture to see it at full size.

### Geometric and woven on oak

14 designs: Greek key, chevron, houndstooth, tartan, gingham, herringbone, Aztec, honeycomb and more.

[![Geometric and woven on oak](showcase/tubes/tube-oak-geometric-three-quarter.jpg)](showcase/tubes/tube-oak-geometric-three-quarter.jpg)

| | |
|---|---|
| [![Geometric and woven on oak, low angle](showcase/tubes/tube-oak-geometric-low-angle.jpg)](showcase/tubes/tube-oak-geometric-low-angle.jpg) | [![Geometric and woven on oak, top down](showcase/tubes/tube-oak-geometric-top-down.jpg)](showcase/tubes/tube-oak-geometric-top-down.jpg) |
| [![Geometric and woven on oak, close left](showcase/tubes/tube-oak-geometric-close-left.jpg)](showcase/tubes/tube-oak-geometric-close-left.jpg) | [![Geometric and woven on oak, close right](showcase/tubes/tube-oak-geometric-close-right.jpg)](showcase/tubes/tube-oak-geometric-close-right.jpg) |

### The five engines on dark walnut

12 designs from the engines: grown maze and kilim, coral, spots, Truchet arcs, knotwork, marbling, swirls, patchwork quilt, a painted tile, a random-geometry maze and a cellular automaton.

[![The five engines on dark walnut](showcase/tubes/tube-walnut-engines-three-quarter.jpg)](showcase/tubes/tube-walnut-engines-three-quarter.jpg)

| | |
|---|---|
| [![The five engines on dark walnut, low angle](showcase/tubes/tube-walnut-engines-low-angle.jpg)](showcase/tubes/tube-walnut-engines-low-angle.jpg) | [![The five engines on dark walnut, top down](showcase/tubes/tube-walnut-engines-top-down.jpg)](showcase/tubes/tube-walnut-engines-top-down.jpg) |
| [![The five engines on dark walnut, close left](showcase/tubes/tube-walnut-engines-close-left.jpg)](showcase/tubes/tube-walnut-engines-close-left.jpg) | [![The five engines on dark walnut, close right](showcase/tubes/tube-walnut-engines-close-right.jpg)](showcase/tubes/tube-walnut-engines-close-right.jpg) |

### Little motifs on concrete

12 designs: mushrooms, camo, paw prints, leopard, snowflakes, rainbow fade, a lattice, moons, clovers, sparkles, evil eyes and spooky shapes.

[![Little motifs on concrete](showcase/tubes/tube-concrete-motifs-three-quarter.jpg)](showcase/tubes/tube-concrete-motifs-three-quarter.jpg)

| | |
|---|---|
| [![Little motifs on concrete, low angle](showcase/tubes/tube-concrete-motifs-low-angle.jpg)](showcase/tubes/tube-concrete-motifs-low-angle.jpg) | [![Little motifs on concrete, top down](showcase/tubes/tube-concrete-motifs-top-down.jpg)](showcase/tubes/tube-concrete-motifs-top-down.jpg) |
| [![Little motifs on concrete, close left](showcase/tubes/tube-concrete-motifs-close-left.jpg)](showcase/tubes/tube-concrete-motifs-close-left.jpg) | [![Little motifs on concrete, close right](showcase/tubes/tube-concrete-motifs-close-right.jpg)](showcase/tubes/tube-concrete-motifs-close-right.jpg) |

### Ancient and tribal on tile

12 designs: sampler, keycross, fire leaf, Baltic, kilim, Andean, Ndebele, piano and random-geometry tiles, charms and shards.

[![Ancient and tribal on tile](showcase/tubes/tube-tile-ancient-three-quarter.jpg)](showcase/tubes/tube-tile-ancient-three-quarter.jpg)

| | |
|---|---|
| [![Ancient and tribal on tile, low angle](showcase/tubes/tube-tile-ancient-low-angle.jpg)](showcase/tubes/tube-tile-ancient-low-angle.jpg) | [![Ancient and tribal on tile, top down](showcase/tubes/tube-tile-ancient-top-down.jpg)](showcase/tubes/tube-tile-ancient-top-down.jpg) |
| [![Ancient and tribal on tile, close left](showcase/tubes/tube-tile-ancient-close-left.jpg)](showcase/tubes/tube-tile-ancient-close-left.jpg) | [![Ancient and tribal on tile, close right](showcase/tubes/tube-tile-ancient-close-right.jpg)](showcase/tubes/tube-tile-ancient-close-right.jpg) |

### A random mix on linen

14 designs picked at random from the library.

[![A random mix on linen](showcase/tubes/tube-linen-mixed-three-quarter.jpg)](showcase/tubes/tube-linen-mixed-three-quarter.jpg)

| | |
|---|---|
| [![A random mix on linen, low angle](showcase/tubes/tube-linen-mixed-low-angle.jpg)](showcase/tubes/tube-linen-mixed-low-angle.jpg) | [![A random mix on linen, top down](showcase/tubes/tube-linen-mixed-top-down.jpg)](showcase/tubes/tube-linen-mixed-top-down.jpg) |
| [![A random mix on linen, close left](showcase/tubes/tube-linen-mixed-close-left.jpg)](showcase/tubes/tube-linen-mixed-close-left.jpg) | [![A random mix on linen, close right](showcase/tubes/tube-linen-mixed-close-right.jpg)](showcase/tubes/tube-linen-mixed-close-right.jpg) |

### A long tube: 17 designs on oak

17 designs picked at random, the longest tube in the set.

[![A long tube: 17 designs on oak](showcase/tubes/tube-oak-mixed-long-three-quarter.jpg)](showcase/tubes/tube-oak-mixed-long-three-quarter.jpg)

| | |
|---|---|
| [![A long tube: 17 designs on oak, low angle](showcase/tubes/tube-oak-mixed-long-low-angle.jpg)](showcase/tubes/tube-oak-mixed-long-low-angle.jpg) | [![A long tube: 17 designs on oak, top down](showcase/tubes/tube-oak-mixed-long-top-down.jpg)](showcase/tubes/tube-oak-mixed-long-top-down.jpg) |
| [![A long tube: 17 designs on oak, close left](showcase/tubes/tube-oak-mixed-long-close-left.jpg)](showcase/tubes/tube-oak-mixed-long-close-left.jpg) | [![A long tube: 17 designs on oak, close right](showcase/tubes/tube-oak-mixed-long-close-right.jpg)](showcase/tubes/tube-oak-mixed-long-close-right.jpg) |

The tube renders are made by `tools/showcase/tube.mjs`.

## License

[MIT](LICENSE): free to use, copy, modify and share.
