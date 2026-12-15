# Asset credits

Assets from [Poly Haven](https://polyhaven.com), all licensed CC0 (public domain). Credit isn't required, but we keep this list anyway.

| Asset | Type | Author(s) | Link | Where it's used |
|---|---|---|---|---|
| Studio Small 08 | HDRI (1k) | Sergej Majboroda | https://polyhaven.com/a/studio_small_08 | Image-based lighting in the Poly Haven test keyframes (not yet in the live game) |
| Polar Fleece | Texture (1k: normal, roughness, detail from diffuse) | colormass, Rico Cilliers | https://polyhaven.com/a/polar_fleece | Puppet skin and hair in the game (`assets/felt/fleece_*.jpg`, 512 px copies) and the test keyframes |
| Caban | Texture (1k: normal, roughness, detail from diffuse) | colormass, Rico Cilliers | https://polyhaven.com/a/caban | Puppet clothes in the game (`assets/felt/wool_*.jpg`, 512 px copies), plus felt set pieces and the patchwork floor in the test keyframes |
| Plywood | Texture (1k: normal, roughness, detail from diffuse) | Rob Tuytel | https://polyhaven.com/a/plywood | Wooden walls, desks and counters in the test keyframes |
| Potted Plant 02 | Model (GLB, 1k textures) | Rico Cilliers | https://polyhaven.com/a/potted_plant_02 | Office plants in the test keyframes |
| Wet Floor Sign 01 | Model (GLB, 1k textures) | Fran Calvente | https://polyhaven.com/a/WetFloorSign_01 | By the kitchen spill in the test keyframes |
| Red Brick | Texture (1k diffuse, 512 px normal) | Rob Tuytel | https://polyhaven.com/a/red_brick | The office walls, window wall and meeting-room walls in level 1 (`assets/brick/`) |

The `*_detail_1k.jpg` files are greyscale versions of each texture's diffuse map, re-centred so they add the texture's light and dark detail while our own felt colours show through.

## Generated with Artlist

| Asset | File | Made with | Where it's used |
| --- | --- | --- | --- |
| Memo, sculpted felt puppet | `assets/artlist/memo.glb` | Artlist image-to-3D (Tripo), from scarlettabbott's own Memo turnaround art | The player character in every level |
| Four-seat desk bank with chairs | `assets/artlist/bank.glb` | Artlist text-to-3D (Tripo) | The four desk banks in level 1 |
| Yellow felt office chair | `assets/artlist/chair.glb` | Artlist text-to-3D (Tripo) | Your chair at your desk in level 1 |
| Reception counter | `assets/artlist/reception.glb` | Artlist text-to-3D (Tripo) | Reception in level 1 |
| Meeting table | `assets/artlist/meeting.glb` | Artlist text-to-3D (Tripo) | Both meeting rooms, and your desk with the jug trimmed off |

Raw downloads are kept out of git. `tools/compact_glb.py` shrinks a raw model for the browser (1024px colour, 512px normal map, matte material).
