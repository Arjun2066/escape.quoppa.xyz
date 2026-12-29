# Room renderer

Source for the artwork in the built-in rooms: `scenes.js` is *The Clockmaker's Study*, `pannimoonj.js` is
*The Headmaster's Office*, whose creatures and props are modelled in `magic.js` with the tools in `sculpt.js`. It builds each room from CC0 Poly Haven models and
original props, path traces it on the GPU in headless Chrome, and writes parallax layers, item
turntables and projected hotspot outlines (`hots.json`).

This is an offline tool. The app does not depend on it, so its packages are not in the root `package.json`.

```sh
mkdir -p work/render && cp -r src render.mjs work/render/ && cd work/render
npm init -y && npm i three three-mesh-bvh three-gpu-pathtracer oidn-webgpu playwright-core esbuild
node ../../fetch-assets.mjs "$PWD/../assets3d"          # about 190 MB
mkdir -p weights out                                    # weights/a.tza = rt_hdr_alb_nrm.tza from RenderKit/oidn-weights
node render.mjs 2048 140 study shop shopopen:mid clutter # width, samples per pixel, scenes[:layers]
node render.mjs 2048 140 pmOffice pmAlcove pmAlcoveC:bg+mid+glow      # `glow` layers are soft halos around flames and magic
node ../../note-art.mjs ../../../..                      # the illustrated note pages
```

Needs Google Chrome with WebGPU.
