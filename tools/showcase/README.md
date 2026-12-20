# Showcase renderer

Renders the pictures, GIFs and MP4 turntables in `../../showcase/` by driving the app in headless Microsoft Edge
(needs Node 22+ and Python; Windows paths to Edge are set in `cdp.mjs`). No ffmpeg: frames are drawn in the page,
H.264 is encoded with WebCodecs, and `mp4.mjs` and `gif.mjs` write the containers.

```
node tools/showcase/cap.mjs . showcase stills     # PNG pictures (cuff + flat)
node tools/showcase/cap.mjs . showcase gif        # 30-frame GIF turntables
node tools/showcase/cap.mjs . showcase video      # 8 s MP4 turntables
node tools/showcase/cap.mjs . showcase stills coral,quilt   # only some designs
```

Tube pictures (a long tube on a floor, many designs around it):

```
node tools/showcase/survey.mjs .          # measures every recipe, writes survey.json (already included)
node tools/showcase/tube.mjs . showcase/tubes             # all six sets, five views each
node tools/showcase/tube.mjs . showcase/tubes oak-geometric   # one set
```

Collection sheets for the README (every loom-band style once, then a dozen designs from five styles):

```
node tools/showcase/sheets.mjs . showcase/collections
```

Add a comma-separated list to render only some sheets, for example `kenyan-african,zulu,new-engines`.
